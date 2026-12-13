import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { loadInputs } from './components.js';
import { compareProperties, propertiesScript } from './properties.js';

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
  assert.deepEqual(compareProperties(figma, metadata), ["Link: Figma's tone property has no code prop; add a row to figmaProps"]);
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
