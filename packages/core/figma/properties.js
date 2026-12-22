// The component property check in CI (decision record 0085). CI cannot read the
// Figma library (0051), so after the page scripts run, an agent runs the
// read-only dist/Properties.js through the official Figma MCP and commits its
// result as properties.json: each component set's properties, with their types,
// variant options and defaults. CI compares that snapshot with the component
// metadata and the figmaProps rows in components.js.
//
//   node figma/properties.js script                writes dist/Properties.js
//   node figma/properties.js write <result.json>   writes properties.json
//   node figma/properties.js check [--strict]
//
// check prints a notice and exits 0 when Figma and code differ; with --strict,
// on the release pull request, it fails, as the token snapshot check does.
import console from 'node:console';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { argv, env, exit } from 'node:process';
import { fileURLToPath } from 'node:url';
import { figmaProps } from './components.js';

const here = (path) => fileURLToPath(new URL(path, import.meta.url));

// Figma-only properties that need no row: state draws what code gets from the
// pointer and keyboard (0031), and show<Name> shows the <name> property.
const figmaOnly = (name, properties) => name === 'state' || (/^show[A-Z]/.test(name) && `${name[4].toLowerCase()}${name.slice(5)}` in properties);

// The other properties Figma has and code does not, each with its reason
// (0140). A property that is not listed fails the check, and so does an entry
// Figma no longer has.
const invalid = 'Draws the error look; in code, setting error does it.';
const oneItem = 'Figma draws one item; code takes it in items.';
export const figmaOnlyProps = {
  Accordion: { title: oneItem, content: oneItem },
  BottomNavigation: { places: 'How many places are drawn; in code, the length of items.' },
  Breadcrumbs: { current: "The last step's label, from items.", levels: 'How many steps come before it; in code, the length of items.', showSiblings: 'Shows the arrow of a page that opens a menu; in code, siblings on the last item.' },
  Checkbox: { invalid },
  Combobox: { invalid },
  DatePicker: { invalid },
  EmptyState: { screen: 'Draws the compact or regular layout; code follows the screen.', showIcon: 'Shows the icon; in code, setting icon does it.' },
  List: { title: oneItem, description: oneItem, leading: oneItem, trailing: oneItem, disabled: oneItem, pressable: 'Draws a row that is a link or button; in code, href or onPress on the item.' },
  Menu: { icons: 'Draws the items with icons; in code, icon on each item.', showItem3: 'Shows a third item, from items.', showItem4: 'Shows a fourth item, from items.' },
  Pagination: { layout: 'Draws the compact or regular layout; code follows the screen.' },
  RadioGroup: { invalid, showOption3: 'Shows a third option, from options.' },
  SearchField: { filled: 'Draws the field with text in it; code has value.' },
  Select: { invalid },
  Sheet: { screen: 'Draws the compact or regular layout; code follows the screen.' },
  SideNavigation: { icons: 'Draws the items with icons; in code, icon on each item.', title: "The header's title, from header.", description: "The header's description, from header.", showImage: "Shows the header's image; in code, setting image does it." },
  Tabs: { content: "The selected tab's content, from items.", showTab3: 'Shows a third tab, from items.', showTab4: 'Shows a fourth tab, from items.' },
  TextArea: { invalid },
  TextField: { invalid },
  Tooltip: { side: 'Draws it above or below; code picks the side with room.' },
  TopAppBar: { showAction1: 'Shows the first action, from actions.', showAction2: 'Shows the second action, from actions.', showMore: 'Shows the More actions button; in code, setting menu does it.' },
};

// Where a variant names a code value its own way: code value to Figma option.
export const figmaOptions = {
  DataTable: { layout: { scroll: 'table', stack: 'stacked' } },
};

// A code prop's values as Figma variant options, which are always strings.
function codeOptions(prop) {
  if (prop.values) return prop.values.map(String);
  if (prop.type === 'boolean') return ['false', 'true'];
  return null;
}

const codeDefault = (prop) => ('default' in prop ? String(prop.default) : prop.type === 'boolean' ? 'false' : undefined);

// What differs between the Figma snapshot and the code, for every component
// that has a set in the library.
export function compareProperties(snapshot, metadata) {
  const problems = [];
  for (const [name, properties] of Object.entries(snapshot)) {
    const rows = figmaProps[name];
    const entry = metadata[name];
    if (!rows || !entry) {
      problems.push(`${name} is in Figma but has no component in code`);
      continue;
    }
    const claimed = new Set();
    for (const prop of entry.api.props) {
      const row = rows[prop.name];
      if (!row?.property) continue;
      claimed.add(row.property);
      const figma = properties[row.property];
      if (!figma) {
        problems.push(`${name}.${prop.name}: Figma has no ${row.property} property`);
        continue;
      }
      // An aligned prop has the code's name (0031).
      if (row.status === 'Aligned' && row.property !== prop.name) problems.push(`${name}.${prop.name} is aligned but named ${row.property} in Figma`);
      const named = figmaOptions[name]?.[row.property];
      const options = codeOptions(prop)?.map((value) => named?.[value] ?? value);
      if (figma.type !== 'VARIANT' || !options) continue;
      const missing = options.filter((value) => !figma.options.includes(value));
      const extra = figma.options.filter((value) => !options.includes(value));
      if (missing.length > 0) problems.push(`${name}.${prop.name}: Figma lacks ${missing.join(', ')}`);
      if (row.status === 'Aligned') {
        if (extra.length > 0) problems.push(`${name}.${prop.name}: Figma also has ${extra.join(', ')}; mark the row Differs or remove them`);
        const fallback = codeDefault(prop);
        if (fallback !== undefined && figma.default !== fallback) problems.push(`${name}.${prop.name}: the default is ${figma.default} in Figma, ${fallback} in code`);
      }
    }
    const listed = figmaOnlyProps[name] ?? {};
    for (const property of Object.keys(listed)) {
      if (!(property in properties)) problems.push(`${name}: Figma has no ${property} property; remove it from figmaOnlyProps`);
      else if (claimed.has(property)) problems.push(`${name}.${property} has a code prop; remove it from figmaOnlyProps`);
    }
    for (const property of Object.keys(properties)) {
      if (!claimed.has(property) && !figmaOnly(property, properties) && !(property in listed)) problems.push(`${name}: Figma's ${property} property has no code prop; add a row to figmaProps, or list it in figmaOnlyProps`);
    }
  }
  return problems;
}

// Later sets are listed by their Figma name, such as Radio group; the snapshot
// uses the code name, RadioGroup, as the metadata does.
const codeName = (name) => name.split(' ').map((word) => `${word[0].toUpperCase()}${word.slice(1)}`).join('');

// The read-only script that reads the snapshot from the library, by the node
// IDs in library-nodes.json.
export function propertiesScript(nodes) {
  const sets = Object.fromEntries(Object.entries(nodes).filter(([name]) => !name.startsWith('$') && !name.includes('/')).map(([name, id]) => [codeName(name), id]));
  return [
    '// Generated by packages/core/figma/properties.js. Run it unchanged through the official Figma MCP; it changes nothing (0085).',
    `const SETS = ${JSON.stringify(sets)};`,
    'const out = {};',
    'for (const [name, id] of Object.entries(SETS)) {',
    '  const node = await figma.getNodeByIdAsync(id);',
    "  if (!node) throw new Error(name + ' is not at ' + id + ': update library-nodes.json');",
    "  const owner = node.type === 'COMPONENT' && node.parent && node.parent.type === 'COMPONENT_SET' ? node.parent : node;",
    '  out[name] = {};',
    '  // A slot whose link is lost is saved as a frame, and its property stays with nothing to fill.',
    "  const slots = new Set(owner.findAll((layer) => layer.type === 'SLOT').map((layer) => layer.componentPropertyReferences && layer.componentPropertyReferences.slotContentId));",
    '  for (const [key, d] of Object.entries(owner.componentPropertyDefinitions)) {',
    "    if (out[name][key.split('#')[0]]) throw new Error(name + ' has two ' + key.split('#')[0] + ' properties');",
    "    if (d.type === 'SLOT' && !slots.has(key)) throw new Error(name + ' has no slot for its ' + key.split('#')[0] + ' property');",
    "    const property = { type: d.type };",
    "    if (d.type === 'VARIANT') Object.assign(property, { options: d.variantOptions, default: d.defaultValue });",
    "    else if (d.type === 'TEXT' || d.type === 'BOOLEAN') property.default = d.defaultValue;",
    "    out[name][key.split('#')[0]] = property;",
    '  }',
    '}',
    'return out;',
    '',
  ].join('\n');
}

const sorted = (object) => Object.fromEntries(Object.entries(object).sort(([a], [b]) => a.localeCompare(b)));

async function loadMetadata() {
  const { loadInputs } = await import('./components.js');
  return (await loadInputs()).metadata;
}

if (argv[1] === fileURLToPath(import.meta.url)) {
  const [command, ...rest] = argv.slice(2);
  if (command === 'script') {
    mkdirSync(here('./dist/'), { recursive: true });
    writeFileSync(here('./dist/Properties.js'), propertiesScript(JSON.parse(readFileSync(here('library-nodes.json'), 'utf8'))));
    console.log('Wrote figma/dist/Properties.js.');
  } else if (command === 'write' && rest.length === 1) {
    const result = JSON.parse(readFileSync(rest[0], 'utf8'));
    const snapshot = sorted(Object.fromEntries(Object.entries(result).map(([name, properties]) => [name, sorted(properties)])));
    writeFileSync(here('properties.json'), `${JSON.stringify(snapshot, null, 2)}\n`);
    console.log(`Wrote figma/properties.json: ${Object.keys(snapshot).length} components.`);
  } else if (command === 'check') {
    const strict = rest.includes('--strict');
    const problems = compareProperties(JSON.parse(readFileSync(here('properties.json'), 'utf8')), await loadMetadata());
    const annotate = env.GITHUB_ACTIONS ? (level, text) => console.log(`::${level} title=Figma properties::${text}`) : (level, text) => console.log(text);
    if (problems.length === 0) {
      console.log("The Figma components' properties match the code.");
    } else {
      annotate(strict ? 'error' : 'notice', `Figma's components differ from the code in ${problems.length} place(s). Run the page scripts, then Properties.js (packages/core/figma/README.md).`);
      for (const problem of problems) console.log(`  ${problem}`);
      if (strict) exit(1);
    }
  } else {
    console.error('Usage: node figma/properties.js script | write <result.json> | check [--strict]');
    exit(2);
  }
}
