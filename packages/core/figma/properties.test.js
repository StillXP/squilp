import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { loadInputs } from './components.js';
import { compareProperties, figmaOnlyProps, propertiesScript } from './properties.js';

const { metadata } = await loadInputs();
const snapshot = JSON.parse(readFileSync(new URL('./properties.json', import.meta.url), 'utf8'));
const copy = () => JSON.parse(JSON.stringify(snapshot));

test('the committed snapshot reads, and names only components in code', () => {
  for (const name of Object.keys(snapshot)) assert.ok(metadata[name], name);
});

test('finds a variant option code has and Figma lacks', () => {
  const figma = copy();
  figma.Button.size.options = ['sm', 'md'];
  assert.deepEqual(compareProperties(figma, metadata), ['Button.size: Figma lacks lg']);
});

test('finds an extra option or another default on an aligned prop', () => {
  const figma = copy();
  figma.Button.variant.options.push('ghost');
  figma.Button.size.default = 'lg';
  assert.deepEqual(compareProperties(figma, metadata), ['Button.variant: Figma also has ghost; mark the row Differs or remove them', 'Button.size: the default is lg in Figma, md in code']);
});

test('finds a Figma property with no code prop, but allows state and show<Name>', () => {
  const figma = copy();
  figma.Link.tone = { type: 'VARIANT', options: ['a', 'b'], default: 'a' };
  figma.Link.showChildren = { type: 'BOOLEAN', default: true };
  assert.deepEqual(compareProperties(figma, metadata), ["Link: Figma's tone property has no code prop; add a row to figmaProps, or list it in figmaOnlyProps"]);
});

test('finds a property Figma no longer has', () => {
  const figma = copy();
  delete figma.Icon.size;
  assert.deepEqual(compareProperties(figma, metadata), ['Icon.size: Figma has no size property']);
});

test('the read script names every component set and no icon', () => {
  const script = propertiesScript(JSON.parse(readFileSync(new URL('./library-nodes.json', import.meta.url), 'utf8')));
  assert.match(script, /"Card":"96:72"/);
  assert.doesNotMatch(script, /Icons\//);
  assert.ok(script.length < 50_000);
});

// Runs the read script on one set, standing in for Figma.
async function readSet(definitions, layers) {
  const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
  const set = { type: 'COMPONENT_SET', componentPropertyDefinitions: definitions, findAll: (match) => layers.filter(match) };
  return new AsyncFunction('figma', propertiesScript({ List: '1:1' }))({ getNodeByIdAsync: async () => set });
}

test('the read script stops on a slot property with no slot, and on two of one name', async () => {
  const slot = (key) => ({ type: 'SLOT', componentPropertyReferences: { slotContentId: key } });
  assert.deepEqual(await readSet({ 'leading#1:2': { type: 'SLOT' } }, [slot('leading#1:2')]), { List: { leading: { type: 'SLOT' } } });
  await assert.rejects(readSet({ 'leading#1:2': { type: 'SLOT' } }, [{ type: 'FRAME' }]), /List has no slot for its leading property/);
  const two = { 'leading#1:2': { type: 'SLOT' }, 'leading#1:3': { type: 'SLOT' } };
  await assert.rejects(readSet(two, [slot('leading#1:2'), slot('leading#1:3')]), /List has two leading properties/);
});

test('the read script uses the code name, as the metadata does', () => {
  const script = propertiesScript(JSON.parse(readFileSync(new URL('./library-nodes.json', import.meta.url), 'utf8')));
  const names = Object.keys(JSON.parse(script.match(/^const SETS = (.*);$/m)[1]));
  for (const name of names) assert.ok(metadata[name], name);
});

test('the snapshot covers every component set in the library', () => {
  const nodes = JSON.parse(readFileSync(new URL('./library-nodes.json', import.meta.url), 'utf8'));
  const sets = Object.keys(nodes).filter((name) => !name.startsWith('$') && !name.includes('/'));
  assert.equal(Object.keys(snapshot).length, sets.length);
  assert.deepEqual(compareProperties(snapshot, metadata), []);
});

test('a listed Figma-only property passes, and the list cannot go stale', () => {
  for (const [name, listed] of Object.entries(figmaOnlyProps)) {
    for (const [property, reason] of Object.entries(listed)) assert.ok(snapshot[name]?.[property] && reason, `${name}.${property}`);
  }
  const figma = copy();
  delete figma.Sheet.screen;
  figma.Sheet.edge = { type: 'VARIANT', options: ['a', 'b'], default: 'a' };
  assert.deepEqual(compareProperties(figma, metadata), [
    'Sheet: Figma has no screen property; remove it from figmaOnlyProps',
    "Sheet: Figma's edge property has no code prop; add a row to figmaProps, or list it in figmaOnlyProps",
  ]);
});

test('a variant that names code values its own way is checked through figmaOptions', () => {
  const figma = copy();
  figma.DataTable.layout.options = ['table'];
  assert.deepEqual(compareProperties(figma, metadata), ['DataTable.compactLayout: Figma lacks stacked']);
});
