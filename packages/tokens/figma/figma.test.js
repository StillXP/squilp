import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { checkDrift } from './drift.js';
import { figmaImport } from './import.js';
import { reviewPage } from './review.js';
import { figmaScript } from './script.js';

const { doc, styles } = figmaImport(fileURLToPath(new URL('../src', import.meta.url)));
const EXT = 'figma-console-mcp';

function leaves(node, path = [], out = []) {
  if (node && typeof node === 'object' && '$value' in node) out.push({ path, token: node });
  else for (const [key, value] of Object.entries(node ?? {})) if (!key.startsWith('$') && value && typeof value === 'object') leaves(value, [...path, key], out);
  return out;
}

test('the import has the three collections, with their modes', () => {
  assert.deepEqual(Object.keys(doc), ['Primitives', 'Color', 'Typography']);
  const modes = (set) => new Set(leaves(doc[set]).map(({ token }) => [token.$extensions[EXT].primaryMode, ...Object.keys(token.$extensions[EXT].modes ?? {})].join()));
  assert.deepEqual([...modes('Primitives')], ['Value']);
  assert.deepEqual([...modes('Color')], ['Light,Dark,High contrast']);
  assert.deepEqual([...modes('Typography')], ['Value']);
});

test('Typography holds the type scale: 29 variables, no text style variables', () => {
  const names = leaves(doc.Typography).map(({ path }) => path.join('/'));
  assert.equal(names.length, 29);
  assert.ok(names.every((name) => /^(font\/(size|weight)|line-height|letter-spacing|text\/family)\//.test(name)), names.join());
});

test('only the web families reach Figma, as one name each, in Primitives', () => {
  assert.deepEqual(doc.Primitives.font.family.inter.$value, 'Inter');
  assert.deepEqual(doc.Primitives.font.family['jetbrains-mono'].$value, 'JetBrains Mono');
  assert.deepEqual(Object.keys(doc.Primitives.font.family).filter((key) => !key.startsWith('$')), ['inter', 'jetbrains-mono']);
});

test('every reference names the collection that owns it', () => {
  for (const set of Object.keys(doc)) {
    for (const { path, token } of leaves(doc[set])) {
      const values = [token.$value, ...Object.values(token.$extensions[EXT].modes ?? {})];
      for (const value of values.filter((v) => typeof v === 'string' && v.startsWith('{'))) {
        assert.match(value, /^\{(primitives|color|typography)\./, `${set} ${path.join('.')}`);
      }
    }
  }
});

test('a token sharing a group name keeps the path under "@"', () => {
  assert.equal(doc.Color.color.background.accent['@'].$extensions[EXT].leafRemap, true);
});

test('Color and Typography variables are offered only in their own pickers', () => {
  const scopes = (set) => leaves(doc[set]).map(({ path, token }) => [path.join('/'), token.$extensions[EXT].scopes]);
  for (const [name, scope] of [...scopes('Color'), ...scopes('Typography')]) assert.ok(scope?.length > 0 && !scope.includes('ALL_SCOPES'), name);
  assert.deepEqual(Object.fromEntries(scopes('Typography'))['font/size/200'], ['FONT_SIZE']);
  assert.deepEqual(Object.fromEntries(scopes('Color'))['color/text/default'], ['TEXT_FILL']);
  // Primitives get no scopes from the Figma script: the import reads [] as every scope.
  assert.ok(leaves(doc.Primitives).every(({ token }) => token.$extensions[EXT].scopes === undefined));
});

test('the 15 text styles bind all five properties to Typography variables', () => {
  assert.equal(styles.length, 15);
  const typography = new Set(leaves(doc.Typography).map(({ path }) => path.join('/')));
  for (const { name, bindings } of styles) {
    assert.deepEqual(Object.keys(bindings), ['font-family', 'font-size', 'font-weight', 'line-height', 'letter-spacing'], name);
    for (const variable of Object.values(bindings)) assert.ok(typography.has(variable), `${name}: ${variable}`);
  }
  assert.deepEqual(styles.find(({ name }) => name === 'body/sm').bindings, {
    'font-family': 'text/family/default',
    'font-size': 'font/size/200',
    'font-weight': 'font/weight/regular',
    'line-height': 'line-height/200',
    'letter-spacing': 'letter-spacing/400',
  });
});

test('the Figma script carries the styles and hides the primitives', () => {
  const script = figmaScript(styles);
  assert.ok(script.includes('"name":"heading/md"'));
  assert.ok(script.includes('primitives.hiddenFromPublishing = true'));
  assert.doesNotThrow(() => new Function(`return (async () => {${script}})`));
});

const update = (path, before, after) => ({ path, before: { Value: { literal: before } }, after: { Value: { literal: { value: after, unit: 'px' } } } });
const dryRun = (toUpdate, extra = {}) => ({
  diff: {
    summary: { unchanged: 133 },
    samples: { toCreate: [], toRename: [], toDelete: [], toUpdate, ...extra },
    truncated: { toCreate: false, toUpdate: false, toRename: false, toDelete: false },
  },
});

test('the drift check ignores float rounding', () => {
  const result = checkDrift(dryRun([update('Typography::letter-spacing.100', -0.9599999785423279, -0.96)]));
  assert.deepEqual(result.problems, []);
  assert.equal(result.rounding, 1);
});

test('the drift check fails on a real change, a scope change or a missing variable', () => {
  assert.deepEqual(checkDrift(dryRun([update('Typography::letter-spacing.100', -0.5, -0.96)])).problems, ['toUpdate: Typography::letter-spacing.100']);
  const scope = { path: 'Color::color.text.default', before: { scopes: ['ALL_SCOPES'] }, after: { scopes: ['TEXT_FILL'] }, changes: { scopes: true } };
  assert.equal(checkDrift(dryRun([scope])).problems.length, 1);
  assert.deepEqual(checkDrift(dryRun([], { toCreate: [{ path: 'Typography::line-height.900' }] })).problems, ['toCreate: Typography::line-height.900']);
});

test('the review page shows swatches, deltas, likely renames and the semantic tokens a primitive change reaches', () => {
  const html = reviewPage(
    dryRun(
      [
        { path: 'Primitives::color.neutral.600', before: { Value: { literal: '#FF635F' } }, after: { Value: { literal: { colorSpace: 'srgb', components: [0.94, 0.29, 0.28], hex: '#f04a48' } } } },
        update('Typography::font.size.600', 24, 26),
        update('Typography::letter-spacing.100', -0.9599999785423279, -0.96),
      ],
      { toCreate: [{ path: 'Typography::font.weight.semi-bold' }], toDelete: [{ path: 'Typography::font.weight.semibold' }, { path: 'Typography::line-height.800' }] },
    ),
    doc,
    { file: 'draft', generated: 'now' },
  );
  assert.match(html, /background:#ff635f/);
  assert.match(html, /background:#f04a48/);
  assert.match(html, /Used by <strong>color\/(background|text|border)\//);
  assert.match(html, /26 px<\/code> <span class="delta">\+2</);
  assert.match(html, /Probably renamed to <strong>font\/weight\/semi-bold/);
  assert.match(html, /1 within 0.001 of the source/);
  assert.doesNotMatch(html, /<h2>Creates/);
});

test('the review page says when there is nothing to review, and when the dry run is incomplete', () => {
  assert.match(reviewPage(dryRun([]), doc), /Nothing to review/);
  const cut = dryRun([]);
  cut.diff.truncated.toUpdate = true;
  assert.match(reviewPage(cut, doc), /This page is incomplete/);
  assert.doesNotMatch(reviewPage(cut, doc), /Nothing to review/);
});
