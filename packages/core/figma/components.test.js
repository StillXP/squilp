import assert from 'node:assert/strict';
import { test } from 'node:test';
import { checksum, figmaProps, loadInputs, pageScript, pages } from './components.js';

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

test('the pages come in an order that lets Stack use Text, Heading and Icon', () => {
  assert.deepEqual(
    all.map((page) => page.name),
    ['Grid', 'Text', 'Heading', 'Icon', 'Stack'],
  );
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

test('Icon has every icon in the map, and sizes with md first', () => {
  assert.equal(byName.Icon.icons.length, inputs.icons.length);
  assert.equal(byName.Icon.sizes[0], 'md');
  assert.ok(byName.Icon.icons.some((entry) => entry.filled), 'some icon has a filled shape of its own');
});

test('each script stays under the 50,000 characters the Figma MCP takes', () => {
  for (const page of all) assert.ok(pageScript(page).length < 50000, `${page.name}: ${pageScript(page).length}`);
});

test('a script whose data is unchanged passes its data check', async () => {
  // The stand-in figma global has no variables, so a passing check fails at the first Figma call.
  await assert.rejects(runScript(pageScript(byName.Grid)), /getLocalVariablesAsync/);
});

test('a script whose data changed stops, naming the part', async () => {
  const script = pageScript(byName.Icon);
  const path = byName.Icon.icons.find((entry) => entry.name === 'search').path;
  const changed = script.replace(path, path.replace('69.96', '69.960'));
  assert.notEqual(changed, script);
  await assert.rejects(runScript(changed), /changed after it was generated \(icon search\)/);
  const docs = pageScript(byName.Text).replace('"Alpha.', '"Beta.');
  await assert.rejects(runScript(docs), /\(docs\)/);
});

test('the checksum is FNV-1a', () => {
  assert.equal(checksum(''), '811c9dc5');
  assert.equal(checksum('a'), 'e40c292c');
});
