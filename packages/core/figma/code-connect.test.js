import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { config, templates } from './code-connect.js';
import { figmaProps, loadInputs } from './components.js';

const inputs = await loadInputs();
const files = templates(inputs);
const nodes = JSON.parse(readFileSync(new URL('./library-nodes.json', import.meta.url), 'utf8'));

// Runs a template as Dev Mode would, against an instance with these property
// values. figma.code joins the pieces, which is enough to read the snippet.
function render(file, values, swap, layers = []) {
  const body = files[file].replace("import figma from 'figma'", '').replace('export default', 'return');
  const code = (strings, ...parts) => strings.reduce((text, string, index) => text + string + (index < parts.length ? (parts[index] ?? '') : ''), '');
  const instance = {
    getEnum: (name, mapping) => {
      assert.ok(Object.hasOwn(mapping, values[name]), `${file}: ${name}=${values[name]} is not in the mapping`);
      return mapping[values[name]];
    },
    getString: (name) => values[name],
    getBoolean: (name) => values[name],
    getSlot: (name) => values[name],
    getInstanceSwap: () => swap,
    findLayers: (matches) => layers.filter(matches),
  };
  return new Function('figma', body)({ code, selectedInstance: instance });
}

test('every component in the library has a template, and every node ID is used', () => {
  const used = Object.values(files).map((text) => text.match(/node-id=(\d+-\d+)/)[1].replace('-', ':'));
  assert.deepEqual(used.sort(), Object.entries(nodes).filter(([key]) => !key.startsWith('$')).map(([, id]) => id).sort());
  for (const icon of inputs.icons) assert.ok(files[`Icons-${icon.name}.figma.js`], icon.name);
  assert.equal(files['Grid.figma.js'], undefined, 'Grid has no Figma component (0072)');
});

test('every Figma property in the Props tables is read by its template', () => {
  for (const [name, rows] of Object.entries(figmaProps)) {
    if (name === 'Grid') continue;
    for (const row of Object.values(rows).filter((entry) => entry.property)) {
      assert.match(files[`${name}.figma.js`], new RegExp(`\\('${row.property}'`), `${name} ${row.property}`);
    }
  }
});

test('no template holds the library key: the url names a placeholder', () => {
  for (const [file, text] of Object.entries(files)) assert.match(text, /^\/\/ url=https:\/\/www\.figma\.com\/design\/SQUILP_LIBRARY\//, file);
  assert.deepEqual(config('key').codeConnect.documentUrlSubstitutions, { SQUILP_LIBRARY: 'key' });
});

test('Text and Heading leave out what code takes by default', () => {
  assert.equal(render('Text.figma.js', { variant: 'body-md', children: 'Hi' }).example, '<Text>Hi</Text>');
  assert.equal(render('Text.figma.js', { variant: 'label-sm', children: 'Hi' }).example, '<Text variant="label-sm">Hi</Text>');
  assert.equal(render('Heading.figma.js', { size: 'md', children: 'Pool A' }).example, '<Heading level={3}>Pool A</Heading>');
  assert.equal(render('Heading.figma.js', { size: 'xs', children: 'Pool A' }).example, '<Heading level={5}>Pool A</Heading>');
  assert.equal(render('Heading.figma.js', { size: 'display', children: 'Pool A' }).example, '<Heading level={1} size="display">Pool A</Heading>');
});

test('Icon reads the name and filled from the swapped glyph', () => {
  const glyph = (filled) => ({ type: 'INSTANCE', executeTemplate: () => render('Icons-edit.figma.js', { filled: String(filled) }) });
  assert.equal(render('Icon.figma.js', { size: 'md' }, glyph(false)).example, '<Icon name="edit" />');
  assert.equal(render('Icon.figma.js', { size: 'lg' }, glyph(true)).example, '<Icon name="edit" size="lg" filled />');
});

test('Stack drops Figma’s gap none, and the default direction', () => {
  assert.equal(render('Stack.figma.js', { direction: 'vertical', gap: 'none', children: 'x' }).example, '<Stack>\n  x\n</Stack>');
  assert.equal(render('Stack.figma.js', { direction: 'horizontal', gap: 'lg', children: 'x' }).example, '<Stack direction="horizontal" gap="lg">\n  x\n</Stack>');
});

test('Button leaves out its defaults, and reads an icon only when its toggle is on', () => {
  const base = { variant: 'primary', size: 'md', disabled: 'false', loading: 'false', children: 'Save score', showIconStart: false, showIconEnd: false };
  const glyph = { type: 'INSTANCE', executeTemplate: () => render('Icons-add.figma.js', { filled: 'false' }) };
  assert.equal(render('Button.figma.js', base, glyph).example, '<Button>Save score</Button>');
  assert.equal(
    render('Button.figma.js', { ...base, variant: 'danger', size: 'sm', showIconStart: true, loading: 'true' }, glyph).example,
    '<Button variant="danger" size="sm" iconStart="add" loading>Save score</Button>',
  );
  assert.equal(render('Button.figma.js', { ...base, disabled: 'true', showIconEnd: true }, glyph).example, '<Button iconEnd="add" disabled>Save score</Button>');
});

test('Data table reads its columns from the header cells, or a stacked card’s labels', () => {
  const body = files['DataTable.figma.js'].replace("import figma from 'figma'", '').replace('export default', 'return');
  const run = (layout, layers) => {
    const instance = {
      getString: () => 'Pool A',
      getBoolean: () => true,
      getEnum: (name, mapping) => mapping[name === 'layout' ? layout : 'false'],
      // path never matches a layer inside a nested instance, as in Figma.
      findLayers: (match, { path } = {}) => layers.filter((layer) => match(layer) && (!path || layer.path?.join() === path.join())),
    };
    const code = (strings, ...parts) => strings.reduce((text, string, index) => text + string + (parts[index] ?? ''), '');
    return new Function('figma', body)({ code, selectedInstance: instance }).example;
  };
  const text = (name, textContent, path) => ({ type: 'TEXT', name, textContent, path });
  assert.match(run('table', [text('header', 'Team'), text('header', 'Won')]), /key: 'team', header: 'Team', rowHeader: true \},\n {4}\{ key: 'won', header: 'Won'/);
  assert.match(run('stacked', [text('label', 'Won', ['row 1']), text('label', 'Won', ['row 2'])]), /key: 'name'[^\n]*\n {4}\{ key: 'won'[^\n]*\n {2}\]\}/);
});

test('Side navigation nests the rows in its slot by their level, and writes the header', () => {
  const row = (values, icon) => ({
    type: 'INSTANCE',
    properties: Object.fromEntries(Object.entries(values).map(([name, value]) => [name, { value }])),
    getPropertyValue: (name) => values[name],
    findInstance: () => (icon ? { type: 'INSTANCE', executeTemplate: () => ({ metadata: { props: { name: icon } } }) } : { type: 'ERROR' }),
  });
  const rows = [
    row({ label: 'Events', level: '1', current: 'false', showArrow: true }, 'date'),
    row({ label: 'Men’s Open', level: '2', current: 'false', showArrow: true }),
    row({ label: 'Pools', level: '3', current: 'true', showArrow: false }),
    row({ label: 'Teams', level: '1', current: 'false', showArrow: false }, 'team'),
  ];
  const values = { icons: 'true', header: 'true', items: 'rows', title: 'Summer Sand Classic', description: 'East End Volleyball', showDescription: true, showImage: false };
  const { example } = render('SideNavigation.figma.js', values, undefined, rows);
  assert.equal(
    example,
    `<SideNavigation
  value="events-mens-open-pools"
  header={{ title: 'Summer Sand Classic', description: 'East End Volleyball' }}
  items={[
    { key: 'events', label: 'Events', icon: 'date', items: [
      { key: 'events-mens-open', label: 'Men’s Open', items: [
        { key: 'events-mens-open-pools', label: 'Pools', href: '/events-mens-open-pools' },
      ] },
    ] },
    { key: 'teams', label: 'Teams', icon: 'team', href: '/teams' },
  ]}
/>`,
  );
  assert.doesNotMatch(render('SideNavigation.figma.js', { ...values, header: 'false' }, undefined, rows).example, /header/);
});
