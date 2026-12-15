import assert from 'node:assert/strict';
import { test } from 'node:test';
import { sharedProps, updateProps } from './props.js';

// Props in the metadata files are generated, and CI fails if they are stale (0032, 0067).
test('every metadata file has the props of its shared type', async () => {
  assert.deepEqual(await updateProps({ write: false }), []);
});

test('the generator reads values, defaults, required props and platforms', () => {
  const { Text, Stack } = sharedProps();
  const variant = Text.find((prop) => prop.name === 'variant');
  assert.equal(variant.default, 'body-md');
  assert.equal(variant.required, false);
  assert.ok(variant.values.includes('caption'));
  assert.deepEqual(Text.find((prop) => prop.name === 'children'), {
    name: 'children',
    type: 'ReactNode',
    required: true,
    description: 'The text. To change part of it, nest another Text, with `as="span"` on the web.',
  });
  assert.deepEqual(Text.find((prop) => prop.name === 'as').platformOnly, ['web']);
  // A union of prop sets gives the props they share, with every value.
  assert.deepEqual(Stack.find((prop) => prop.name === 'gap').values, ['xs', 'sm', 'md', 'lg', 'xl']);
});

// Agents guessed the fields of ListItem when the metadata only named it (0139).
test('a prop that takes a named type lists its fields', () => {
  const { List, DataTable, TopAppBar, Card } = sharedProps();
  const items = List.find((prop) => prop.name === 'items');
  assert.equal(items.type, 'ListItem[]');
  assert.deepEqual(items.fields.filter((field) => field.required).map((field) => field.name), ['key', 'title']);
  assert.equal(items.fields.find((field) => field.name === 'leading').type, 'ReactNode');
  const columns = DataTable.find((prop) => prop.name === 'columns');
  assert.equal(columns.type, 'DataTableColumn<Row>[]');
  assert.deepEqual([...columns.fields.find((field) => field.name === 'align').values].sort(), ['end', 'start']);
  assert.equal(columns.fields.find((field) => field.name === 'cell').type, '(row: Row) => ReactNode');
  // A prop that also takes null still lists them.
  assert.ok(DataTable.find((prop) => prop.name === 'sort').fields);
  assert.ok(TopAppBar.find((prop) => prop.name === 'menu').fields);
  assert.ok(Card.every((prop) => prop.fields === undefined));
});
