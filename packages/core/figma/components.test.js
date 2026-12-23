import assert from 'node:assert/strict';
import { test } from 'node:test';
import { checksum, codeType, figmaProps, loadInputs, pageScript, pages } from './components.js';

const inputs = await loadInputs();
const all = pages(inputs);
const byName = Object.fromEntries(all.map((page) => [page.name, page]));

// Runs a page script as the Figma MCP would, with a stand-in for the figma
// global. It reaches the figma global only after the data check passes.
async function runScript(script) {
  const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
  return new AsyncFunction('figma', script)({});
}

test('every code prop has a Figma row, and every Figma row a code prop', () => {
  for (const [name, entry] of Object.entries(inputs.metadata)) {
    const code = entry.api.props.map((prop) => prop.name).sort();
    assert.deepEqual(Object.keys(figmaProps[name]).sort(), code, name);
  }
});

test('every Figma row has a status the Props table knows, and a source for its Figma type', () => {
  for (const rows of Object.values(figmaProps)) {
    for (const [prop, row] of Object.entries(rows)) {
      assert.ok(['Aligned', 'Differs', 'Code only'].includes(row.status), prop);
      assert.ok(row.property || row.figmaType, `${prop}: a property or a figmaType`);
      assert.ok(row.notes, `${prop}: notes`);
    }
  }
});

test('the scripts come in an order that lets Icon, Button and Icon button use Icons, and Stack use Text, Heading and Icon', () => {
  assert.deepEqual(
    all.map((page) => page.name),
    ['Grid', 'Text', 'Heading', 'Icons', 'Icon', 'Stack', 'Button', 'Icon button', 'Button group', 'Card', 'Link', 'Popover', 'Text field', 'Text area', 'Select', 'Combobox', 'Checkbox', 'Radio group', 'Switch', 'Slider', 'Search field', 'Date picker', 'Spinner', 'Progress bar', 'Badge', 'Skeleton', 'Alert', 'Tooltip', 'Toast', 'Dialog', 'Sheet', 'Divider', 'Avatar', 'Tag', 'Empty state', 'Accordion', 'List', 'Tabs', 'Menu', 'Breadcrumbs', 'Pagination', 'Top app bar', 'Side navigation', 'Bottom navigation', 'Data table'],
  );
  assert.equal(byName.Icons.page, 'Icon');
});

test('the code type shows short value lists, and the default or that the prop is required', () => {
  const prop = (name, propName) => inputs.metadata[name].api.props.find((p) => p.name === propName);
  assert.equal(codeType(prop('Stack', 'direction')), "'vertical' | 'horizontal' · 'vertical'");
  assert.equal(codeType(prop('Icon', 'name')), 'string, one of 38 · required');
  assert.equal(codeType(prop('Icon', 'filled')), 'boolean · false');
  assert.equal(codeType(prop('Heading', 'level')), '1 | 2 | 3 | 4 | 5 | 6 · required');
});

test('a script holds only the code its kind uses, and parses', () => {
  const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
  for (const page of all) {
    const script = pageScript(page);
    assert.doesNotMatch(script, /\/\/ #(kinds|end)/, page.name);
    assert.doesNotThrow(() => new AsyncFunction('figma', script), page.name);
  }
  assert.doesNotMatch(pageScript(byName.Icons), /Props \//);
  assert.doesNotMatch(pageScript(byName.Text), /createNodeFromSvg/);
});

test('Text and Heading have a variant per value, the default first', () => {
  assert.deepEqual(
    byName.Text.variants.map((variant) => variant.value),
    [...new Set(['body-md', ...inputs.lists.textVariants])],
  );
  assert.equal(byName.Heading.variants[0].value, 'xl');
  assert.equal(byName.Heading.variants.length, 6);
});

test('Stack has 11 variants, with a gap variable for each direction', () => {
  const variants = byName.Stack.variants;
  assert.equal(variants.length, 11);
  assert.deepEqual(variants[0], { direction: 'vertical', gap: 'none', variable: null });
  for (const { direction, gap, variable } of variants.filter((entry) => entry.gap !== 'none')) {
    assert.equal(variable, `space/${direction === 'vertical' ? 'stack' : 'inline'}/${gap}`);
  }
});

test('Icons has every icon in the map, and Icon sizes with md first', () => {
  assert.equal(byName.Icons.icons.length, inputs.icons.length);
  assert.deepEqual(byName.Icon.glyphs, byName.Icons.icons.map((entry) => entry.name));
  assert.equal(byName.Icon.sizes[0], 'md');
  assert.ok(byName.Icons.icons.find((entry) => entry.name === byName.Icon.shown).filled, 'the sizes row shows an icon with a filled shape of its own');
});

test('each script stays under the 50,000 characters the Figma MCP takes', () => {
  for (const page of all) assert.ok(pageScript(page).length < 50000, `${page.name}: ${pageScript(page).length}`);
});

test('a script whose data is unchanged passes its data check', async () => {
  // The stand-in figma global has no variables, so a passing check fails at the first Figma call.
  await assert.rejects(runScript(pageScript(byName.Grid)), /getLocalVariablesAsync/);
});

test('a script whose data changed stops, naming the part', async () => {
  const script = pageScript(byName.Icons);
  const path = byName.Icons.icons.find((entry) => entry.name === 'search').path;
  const changed = script.replace(path, path.replace('69.96', '69.960'));
  assert.notEqual(changed, script);
  await assert.rejects(runScript(changed), /changed after it was generated \(icon search\)/);
  const docs = pageScript(byName.Text).replace(byName.Text.docs.summary, `${byName.Text.docs.summary} `);
  await assert.rejects(runScript(docs), /\(docs\)/);
});

test('the checksum is FNV-1a', () => {
  assert.equal(checksum(''), '811c9dc5');
  assert.equal(checksum('a'), 'e40c292c');
});

test('Button has every state for each variant and size, with disabled and loading only at state=default', () => {
  const { variants } = byName.Button;
  assert.equal(variants.length, 4 * 3 * 6);
  assert.deepEqual(variants[0], { variant: 'primary', size: 'md', state: 'default', disabled: false, loading: false, background: 'accent', text: 'on-accent', border: null });
  for (const entry of variants.filter((candidate) => candidate.disabled || candidate.loading)) assert.equal(entry.state, 'default');
  const names = variants.map((entry) => [entry.variant, entry.size, entry.state, entry.disabled, entry.loading].join());
  assert.equal(new Set(names).size, variants.length);
  // Tertiary has no fill until hovered, and disabled text is the disabled role everywhere.
  assert.equal(variants.find((entry) => entry.variant === 'tertiary' && entry.disabled).background, null);
  assert.ok(variants.filter((entry) => entry.disabled).every((entry) => entry.text === 'disabled'));
});

test('a slot with a show property keeps its own link, so Figma keeps it a slot', () => {
  for (const [name, slots] of Object.entries({ Card: ['media'], List: ['leading', 'trailing'] })) {
    const script = pageScript(byName[name]);
    assert.match(script, /componentPropertyReferences = \{ slotContentId: first, visible \}/, name);
    for (const slot of slots) {
      assert.match(script, new RegExp(`linkSlot\\(set, '${slot}', `), slot);
      assert.doesNotMatch(script, new RegExp(`=== '${slot}'\\)\\.componentPropertyReferences = \\{ visible`), slot);
    }
  }
});
