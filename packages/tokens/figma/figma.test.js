import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { checkDrift } from './drift.js';
import { figmaImport } from './import.js';
import { reviewPage } from './review.js';
import { figmaScript } from './script.js';
import { compareSnapshot, expectedSnapshot, makeSnapshot } from './snapshot.js';

const { doc, styles, effects, grids } = figmaImport(fileURLToPath(new URL('../src', import.meta.url)));
const EXT = 'figma-console-mcp';

function leaves(node, path = [], out = []) {
  if (node && typeof node === 'object' && '$value' in node) out.push({ path, token: node });
  else for (const [key, value] of Object.entries(node ?? {})) if (!key.startsWith('$') && value && typeof value === 'object') leaves(value, [...path, key], out);
  return out;
}

test('the import has the four collections, with their modes', () => {
  assert.deepEqual(Object.keys(doc), ['Primitives', 'Color', 'Typography', 'Dimensions']);
  const modes = (set) => new Set(leaves(doc[set]).map(({ token }) => [token.$extensions[EXT].primaryMode, ...Object.keys(token.$extensions[EXT].modes ?? {})].join()));
  assert.deepEqual([...modes('Primitives')], ['Value']);
  assert.deepEqual([...modes('Color')], ['Light,Dark,High contrast']);
  assert.deepEqual([...modes('Typography')], ['Value']);
  assert.deepEqual([...modes('Dimensions')], ['Value']);
});

test('Dimensions holds spacing, sizes, radius names, border widths and layout, in their own pickers', () => {
  const scopes = Object.fromEntries(leaves(doc.Dimensions).map(({ path, token }) => [path.join('/'), token.$extensions[EXT].scopes]));
  assert.equal(Object.keys(scopes).length, 58);
  assert.deepEqual(scopes['space/4'], ['GAP']);
  assert.deepEqual(scopes['space/inset/md'], ['GAP']);
  assert.deepEqual(scopes['size/control/md'], ['WIDTH_HEIGHT']);
  assert.deepEqual(scopes['radius/control'], ['CORNER_RADIUS']);
  assert.deepEqual(scopes['border/width/thick'], ['STROKE_FLOAT']);
  assert.deepEqual(scopes['breakpoint/lg'], ['WIDTH_HEIGHT']);
  assert.deepEqual(scopes['layout/grid/margin/expanded'], ['GAP']);
  assert.ok(!Object.keys(scopes).some((name) => /^(motion|layer|elevation)\//.test(name)));
  // Column counts get no scopes from the import: the Figma script clears them.
  assert.equal(scopes['layout/grid/columns/expanded'], undefined);
  assert.equal(doc.Dimensions.layout.grid.columns.expanded.$value, 12);
});

test('a phone screen can bind its own minimum target', () => {
  const target = doc.Dimensions.size.target;
  assert.deepEqual(
    Object.fromEntries(['web', 'ios', 'android'].map((platform) => [platform, target[platform].$value.value])),
    { web: 24, ios: 44, android: 48 },
  );
  assert.equal(target.min.$value, '{dimensions.size.target.web}');
});

test('the radius scale is a primitive, and the radius names point at it', () => {
  assert.deepEqual(Object.keys(doc.Primitives.radius).filter((key) => !key.startsWith('$')), ['none', 'sm', 'md', 'lg', 'xl', 'full']);
  assert.equal(doc.Dimensions.radius.control.$value, '{primitives.radius.md}');
});

test('each size class gets a column grid style bound to its grid variables', () => {
  const dimensions = new Set(leaves(doc.Dimensions).map(({ path }) => path.join('/')));
  assert.deepEqual(grids.map(({ name }) => name), ['layout/compact', 'layout/medium', 'layout/expanded']);
  assert.deepEqual(grids[2].bindings, {
    columns: 'layout/grid/columns/expanded',
    gutter: 'layout/grid/gutter/expanded',
    margin: 'layout/grid/margin/expanded',
  });
  for (const { bindings } of grids) for (const variable of Object.values(bindings)) assert.ok(dimensions.has(variable), variable);
});

test('elevation becomes three drop shadow effect styles', () => {
  assert.deepEqual(effects, [
    { name: 'elevation/raised', description: 'Cards.', shadow: { r: 0, g: 0, b: 0, a: 0.08, x: 0, y: 1, blur: 2, spread: 0 } },
    { name: 'elevation/overlay', description: 'Menus, popovers and sheets.', shadow: { r: 0, g: 0, b: 0, a: 0.16, x: 0, y: 12, blur: 24, spread: -4 } },
    { name: 'elevation/modal', description: 'Dialogs.', shadow: { r: 0, g: 0, b: 0, a: 0.24, x: 0, y: 24, blur: 48, spread: -8 } },
  ]);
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
        assert.match(value, /^\{(primitives|color|typography|dimensions)\./, `${set} ${path.join('.')}`);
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
  assert.deepEqual(Object.fromEntries(scopes('Color'))['color/text/default'], ['SHAPE_FILL', 'TEXT_FILL']);
  // Primitives get no scopes from the Figma script: the import reads [] as every scope.
  assert.ok(leaves(doc.Primitives).every(({ token }) => token.$extensions[EXT].scopes === undefined));
});

test('the 17 text styles bind all five properties to Typography variables', () => {
  assert.equal(styles.length, 17);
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
  const script = figmaScript(styles, effects, grids);
  assert.ok(script.includes('"name":"heading/md"'));
  assert.ok(script.includes('"name":"elevation/overlay"'));
  assert.ok(script.includes('"name":"layout/medium"'));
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

test('the drift check takes a color with alpha as Figma rounds it, and still catches a changed alpha', () => {
  const shade = (stored, alpha) => ({ path: 'Primitives::color.shade.70', before: { Value: { literal: stored } }, after: { Value: { literal: { colorSpace: 'srgb', components: [0, 0, 0], alpha, hex: '#000000' } } } });
  assert.deepEqual(checkDrift(dryRun([shade('#000000B2', 0.7)])).problems, []);
  assert.deepEqual(checkDrift(dryRun([shade('#000000CC', 0.7)])).problems, ['toUpdate: Primitives::color.shade.70']);
  assert.deepEqual(checkDrift(dryRun([shade('#000000', 0.7)])).problems, ['toUpdate: Primitives::color.shade.70']);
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

test('given the variables in Figma, the review page lists every create the dry run cut', () => {
  const figmaNames = (sets) => ({
    collections: sets.map((name) => ({ name })),
    variable_names: sets.flatMap((set) => leaves(doc[set]).map(({ path }) => path.filter((key) => key !== '@').join('/'))),
  });
  const cut = dryRun([], { toCreate: [{ path: 'Dimensions::space.1', type: 'dimension' }] });
  cut.diff.truncated.toCreate = true;
  cut.diff.summary.toCreate = leaves(doc.Dimensions).length;
  const html = reviewPage(cut, doc, { figma: figmaNames(['Primitives', 'Color', 'Typography']) });
  assert.doesNotMatch(html, /This page is incomplete/);
  assert.ok(html.includes('layout/width/content'));
  // A count that does not match the dry run keeps the warning.
  cut.diff.summary.toCreate += 1;
  assert.match(reviewPage(cut, doc, { figma: figmaNames(['Primitives', 'Color', 'Typography']) }), /This page is incomplete/);
});

const src = fileURLToPath(new URL('../src', import.meta.url));
const copy = (value) => JSON.parse(JSON.stringify(value));

test('a snapshot that matches the sources has no drift, and float rounding is not drift', () => {
  const expected = expectedSnapshot(src);
  assert.deepEqual(compareSnapshot(copy(expected), expected), []);
  const rounded = copy(expected);
  rounded.variables['Typography/letter-spacing/100'].values.Value = -0.9599999785423279;
  rounded.styles.effects['elevation/raised'].a = 0.07999999821186066;
  assert.deepEqual(compareSnapshot(rounded, expected), []);
});

test('the snapshot check names a changed value, a missing variable, a scope and a style', () => {
  const expected = expectedSnapshot(src);
  const stale = copy(expected);
  stale.variables['Dimensions/space/4'].values.Value = 14;
  delete stale.variables['Dimensions/layout/width/content'];
  stale.variables['Color/color/text/muted'].scopes = ['ALL_SCOPES'];
  stale.styles.grids['layout/compact'].gutter = 'layout/grid/gutter/medium';
  const problems = compareSnapshot(stale, expected);
  assert.equal(problems.length, 4, problems.join('\n'));
  assert.match(problems.join('\n'), /Dimensions\/space\/4 \(Value\) is 14 in Figma, 16 in the tokens/);
  assert.match(problems.join('\n'), /layout\/width\/content is not in Figma/);
});

test('the snapshot keeps a color\'s alpha, so an opaque color in Figma is drift', () => {
  const expected = expectedSnapshot(src);
  assert.equal(expected.variables['Primitives/color/shade/70'].values.Value, '#000000B2');
  const opaque = copy(expected);
  opaque.variables['Primitives/color/shade/70'].values.Value = '#000000';
  assert.equal(compareSnapshot(opaque, expected).length, 1);
});

test('a snapshot keeps values, modes and scopes from the export, without IDs or the file key', () => {
  const exported = {
    $extensions: { [EXT]: { figmaFileKey: 'KEY', exportedAt: 'now' } },
    color: {
      $extensions: { [EXT]: { originalName: 'Color' } },
      color: {
        text: {
          muted: {
            $type: 'color',
            $value: '{primitives.color.neutral.600}',
            $extensions: { [EXT]: { variableId: 'VariableID:1', lastSyncedValue: { Light: { reference: '{primitives.color.neutral.600}' }, Dark: { reference: '{primitives.color.neutral.400}' } }, scopes: ['TEXT_FILL'] } },
          },
        },
      },
    },
    primitives: { color: { neutral: { 0: { $type: 'color', $value: '#ffffff', $extensions: { [EXT]: { lastSyncedValue: { Value: { literal: '#ffffff' } } } } } } } },
  };
  const snapshot = makeSnapshot(exported, { snapshot: { text: {}, effects: {}, grids: {} } });
  assert.deepEqual(snapshot.variables, {
    'Color/color/text/muted': { values: { Dark: '{primitives.color.neutral.400}', Light: '{primitives.color.neutral.600}' }, scopes: ['TEXT_FILL'] },
    'primitives/color/neutral/0': { values: { Value: '#FFFFFF' } },
  });
  assert.doesNotMatch(JSON.stringify(snapshot), /KEY|VariableID/);
});
