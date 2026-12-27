// Writes figma/dist/code-connect/, the Code Connect templates that map the
// Figma library's components to the React components (decision record 0074),
// from the same metadata and value lists as the page scripts. Publish them with
// `pnpm --filter @squilp/core figma:connect`, which runs the Code Connect CLI
// with the token in the repository's .env file.
//
// Grid has no Figma component (0072), so it has no template. Each Icons/<name>
// set gets a small template that the Icon template reads through the name swap.
import console from 'node:console';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { argv } from 'node:process';
import { fileURLToPath } from 'node:url';
import { loadInputs } from './components.js';

const REPO = 'https://github.com/StillXP/squilp/blob/main/packages/react/src/components/';
const IMPORT = (name) => `import { ${name} } from '@squilp/react'`;
// For components on iOS and Android only, such as Bottom navigation (0123).
const NATIVE_REPO = 'https://github.com/StillXP/squilp/blob/main/packages/react-native/src/components/';
const NATIVE_IMPORT = (name) => `import { ${name} } from '@squilp/react-native'`;

const nodes = JSON.parse(readFileSync(new URL('./library-nodes.json', import.meta.url), 'utf8'));
const identity = (values) => Object.fromEntries(values.map((value) => [String(value), value]));

// One template: the url, source and component comments, then a parserless body.
function template({ node, component, source, body }) {
  if (!nodes[node]) throw new Error(`No node ID for ${node} in figma/library-nodes.json`);
  return [
    `// url=https://www.figma.com/design/SQUILP_LIBRARY/Squilp?node-id=${nodes[node].replace(':', '-')}`,
    `// source=${source}`,
    `// component=${component}`,
    "import figma from 'figma'",
    'const instance = figma.selectedInstance',
    '',
    body.trim(),
    '',
  ].join('\n');
}

const prop = (metadata, component, name) => metadata[component].api.props.find((entry) => entry.name === name);

export function templates({ metadata, icons, lists }) {
  const files = {};
  const add = (file, node, component, body, repo = REPO) => {
    files[file] = template({ node, component, source: `${repo}${component}/${component}.tsx`, body });
  };

  const textVariant = prop(metadata, 'Text', 'variant');
  add('Text.figma.js', 'Text', 'Text', `
const variant = instance.getEnum('variant', ${JSON.stringify(identity(textVariant.values))})
const children = instance.getString('children')

export default {
  example: figma.code\`<Text\${variant === '${textVariant.default}' ? '' : \` variant="\${variant}"\`}>\${children}</Text>\`,
  imports: [${JSON.stringify(IMPORT('Text'))}],
  id: 'text',
  metadata: { nestable: true },
}`);

  // Figma has no level, which sets the page outline. The template picks the
  // level whose default size is the one chosen, and adds size only for display.
  const levelForSize = {};
  for (const [level, size] of Object.entries(lists.headingSizeForLevel)) levelForSize[size] ??= Number(level);
  add('Heading.figma.js', 'Heading', 'Heading', `
const size = instance.getEnum('size', ${JSON.stringify(identity(lists.headingSizes))})
const children = instance.getString('children')
const levels = ${JSON.stringify(levelForSize)}
const level = levels[size] ?? 1

export default {
  example: figma.code\`<Heading level={\${level}}\${levels[size] ? '' : \` size="\${size}"\`}>\${children}</Heading>\`,
  imports: [${JSON.stringify(IMPORT('Heading'))}],
  id: 'heading',
  metadata: { nestable: true },
}`);

  // Each glyph set says its own name and filled value, for the Icon template.
  for (const icon of icons) {
    add(`Icons-${icon.name}.figma.js`, `Icons/${icon.name}`, 'Icon', `
const filled = instance.getEnum('filled', { true: true, false: false })

export default {
  example: figma.code\`<Icon name="${icon.name}"\${filled ? ' filled' : ''} />\`,
  imports: [${JSON.stringify(IMPORT('Icon'))}],
  id: 'icons-${icon.name}',
  metadata: { nestable: true, props: { name: '${icon.name}', filled } },
}`);
  }

  const iconSize = prop(metadata, 'Icon', 'size');
  add('Icon.figma.js', 'Icon', 'Icon', `
const size = instance.getEnum('size', ${JSON.stringify(identity(iconSize.values))})
const glyph = instance.getInstanceSwap('name')
let name
let filled
if (glyph && glyph.type === 'INSTANCE') {
  const props = glyph.executeTemplate().metadata.props
  name = props.name
  filled = props.filled
}

export default {
  example: figma.code\`<Icon name="\${name}"\${size === '${iconSize.default}' ? '' : \` size="\${size}"\`}\${filled ? ' filled' : ''} />\`,
  imports: [${JSON.stringify(IMPORT('Icon'))}],
  id: 'icon',
  // name and filled, for templates that hold an Icon, such as Empty state's.
  metadata: { nestable: true, props: { name, filled } },
}`);

  // align, justify and wrap are the slot's auto layout, not properties (0072),
  // so the template leaves them out. Figma's gap none is code's no gap.
  const direction = prop(metadata, 'Stack', 'direction');
  const gaps = [...new Set([...lists.verticalGaps, ...lists.horizontalGaps])];
  add('Stack.figma.js', 'Stack', 'Stack', `
const direction = instance.getEnum('direction', ${JSON.stringify(identity(direction.values))})
const gap = instance.getEnum('gap', ${JSON.stringify({ none: '', ...identity(gaps) })})
const children = instance.getSlot('children')

export default {
  example: figma.code\`<Stack\${direction === '${direction.default}' ? '' : \` direction="\${direction}"\`}\${gap ? \` gap="\${gap}"\` : ''}>
  \${children}
</Stack>\`,
  imports: [${JSON.stringify(IMPORT('Stack'))}],
  id: 'stack',
  metadata: { nestable: true },
}`);

  // state is Figma's alone (0029), so the template leaves it out. An icon shows
  // only when its showIcon toggle is on; its name comes from the swapped glyph.
  const variant = prop(metadata, 'Button', 'variant');
  const size = prop(metadata, 'Button', 'size');
  add('Button.figma.js', 'Button', 'Button', `
const variant = instance.getEnum('variant', ${JSON.stringify(identity(variant.values))})
const size = instance.getEnum('size', ${JSON.stringify(identity(size.values))})
const disabled = instance.getEnum('disabled', { true: true, false: false })
const loading = instance.getEnum('loading', { true: true, false: false })
const children = instance.getString('children')
const iconName = (glyph) => (glyph && glyph.type === 'INSTANCE' ? glyph.executeTemplate().metadata.props.name : undefined)
const iconStart = instance.getBoolean('showIconStart') ? iconName(instance.getInstanceSwap('iconStart')) : undefined
const iconEnd = instance.getBoolean('showIconEnd') ? iconName(instance.getInstanceSwap('iconEnd')) : undefined

export default {
  example: figma.code\`<Button\${variant === '${variant.default}' ? '' : \` variant="\${variant}"\`}\${size === '${size.default}' ? '' : \` size="\${size}"\`}\${iconStart ? \` iconStart="\${iconStart}"\` : ''}\${iconEnd ? \` iconEnd="\${iconEnd}"\` : ''}\${loading ? ' loading' : ''}\${disabled ? ' disabled' : ''}>\${children}</Button>\`,
  imports: [${JSON.stringify(IMPORT('Button'))}],
  id: 'button',
  metadata: { nestable: true },
}`);

  // label is code's alone: the name screen readers read, which Figma cannot
  // show (0078). The template leaves a placeholder for the handoff to fill in.
  const iconVariant = prop(metadata, 'IconButton', 'variant');
  const iconSizeProp = prop(metadata, 'IconButton', 'size');
  add('IconButton.figma.js', 'IconButton', 'IconButton', `
const variant = instance.getEnum('variant', ${JSON.stringify(identity(iconVariant.values))})
const size = instance.getEnum('size', ${JSON.stringify(identity(iconSizeProp.values))})
const disabled = instance.getEnum('disabled', { true: true, false: false })
const loading = instance.getEnum('loading', { true: true, false: false })
const glyph = instance.getInstanceSwap('icon')
const icon = glyph && glyph.type === 'INSTANCE' ? glyph.executeTemplate().metadata.props.name : undefined

export default {
  example: figma.code\`<IconButton icon="\${icon}" label="Name the action"\${variant === '${iconVariant.default}' ? '' : \` variant="\${variant}"\`}\${size === '${iconSizeProp.default}' ? '' : \` size="\${size}"\`}\${loading ? ' loading' : ''}\${disabled ? ' disabled' : ''} />\`,
  imports: [${JSON.stringify(IMPORT('IconButton'))}],
  id: 'icon-button',
  metadata: { nestable: true },
}`);

  // label is code's alone (0079): the template leaves it out.
  const groupAlign = prop(metadata, 'ButtonGroup', 'align');
  add('ButtonGroup.figma.js', 'ButtonGroup', 'ButtonGroup', `
const align = instance.getEnum('align', ${JSON.stringify(identity(groupAlign.values))})
const children = instance.getSlot('children')

export default {
  example: figma.code\`<ButtonGroup\${align === '${groupAlign.default}' ? '' : \` align="\${align}"\`}>
  \${children}
</ButtonGroup>\`,
  imports: [${JSON.stringify(IMPORT('ButtonGroup'))}],
  id: 'button-group',
  metadata: { nestable: true },
}`);

  // Figma's pressable stands for href or onPress (0081): the template writes an
  // href placeholder for the handoff. media shows only with showMedia on.
  add('Card.figma.js', 'Card', 'Card', `
const pressable = instance.getEnum('pressable', { true: true, false: false })
const media = instance.getBoolean('showMedia') ? instance.getSlot('media') : undefined
const children = instance.getSlot('children')

export default {
  example: figma.code\`<Card\${pressable ? ' href="/where-it-goes"' : ''}\${media ? figma.code\` media={<>\${media}</>}\` : ''}>
  \${children}
</Card>\`,
  imports: [${JSON.stringify(IMPORT('Card'))}],
  id: 'card',
  metadata: { nestable: true },
}`);

  // label is code's alone (0083): the template leaves a placeholder for the
  // handoff. Figma's open draws it open, which code's open controls.
  add('Popover.figma.js', 'Popover', 'Popover', `
const open = instance.getEnum('open', { true: true, false: false })
const trigger = instance.getSlot('trigger')
// A closed popover hides its panel, so Figma gives no content: a placeholder stands in.
const children = open ? instance.getSlot('children') : undefined

export default {
  example: figma.code\`<Popover label="What it is about"\${open ? ' defaultOpen' : ''} trigger={<>\${trigger}</>}>
  \${children ?? '{/* The content, shown when it opens */}'}
</Popover>\`,
  imports: [${JSON.stringify(IMPORT('Popover'))}],
  id: 'popover',
  metadata: { nestable: true },
}`);

  // href is code's alone (0080): the template leaves a placeholder for the
  // handoff, and state, Figma's alone, is left out.
  const linkVariant = prop(metadata, 'Link', 'variant');
  add('Link.figma.js', 'Link', 'Link', `
const variant = instance.getEnum('variant', ${JSON.stringify(identity(linkVariant.values))})
const external = instance.getEnum('external', { true: true, false: false })
const children = instance.getString('children')

export default {
  example: figma.code\`<Link href="/where-it-goes"\${variant === '${linkVariant.default}' ? '' : \` variant="\${variant}"\`}\${external ? ' external' : ''}>\${children}</Link>\`,
  imports: [${JSON.stringify(IMPORT('Link'))}],
  id: 'link',
  metadata: { nestable: true },
}`);

  // The columns are read from the header cells' text, or on a stacked
  // table from the first card's labels under a row header column; the
  // rows come from the app's data, so the handoff writes them (0124). Only
  // header cells have a header layer, and path does not match into them.
  add('DataTable.figma.js', 'Data table', 'DataTable', `
const caption = instance.getString('caption')
const hidden = !instance.getBoolean('showCaption')
const selectable = instance.getEnum('selectable', { true: true, false: false })
const stacked = instance.getEnum('layout', { table: false, stacked: true })
const key = (words) => words.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'name'
const quote = (words) => words.replace(/'/g, "\\\\'")
const words = instance
  .findLayers((node) => node.type === 'TEXT' && node.name === (stacked ? 'label' : 'header'), { traverseInstances: true, ...(stacked && { path: ['row 1'] }) })
  .map((node) => String(node.textContent).trim())
const headers = stacked ? ['Name', ...words] : words
const columns = headers.map((header, index) => \`\\n    { key: '\${key(header)}', header: '\${quote(header)}'\${index === 0 ? ', rowHeader: true' : ', align: \\'end\\', sortable: true'} },\`)

export default {
  example: figma.code\`<DataTable
  caption="\${caption}"\${hidden ? '\\n  hideCaption' : ''}
  columns={[\${columns.join('')}
  ]}
  rows={rows}
  rowKey={(row) => row.id}\${selectable ? '\\n  selectable\\n  onSelectedChange={setSelected}' : ''}
/>\`,
  imports: [${JSON.stringify(IMPORT('DataTable'))}],
  id: 'data-table',
  metadata: { nestable: false },
}`);

  // Each place is an exposed Bottom navigation item, read for its label, icon
  // and whether it is current. iOS and Android only, so it imports from
  // @squilp/react-native (0123).
  add('BottomNavigation.figma.js', 'Bottom navigation', 'BottomNavigation', `
const count = Number(instance.getEnum('places', { 3: '3', 4: '4', 5: '5' }))
const key = (words) => words.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const quote = (words) => words.replace(/'/g, "\\\\'")
const items = []
let value = ''
for (let index = 1; index <= count; index += 1) {
  const item = instance.findInstance(\`item \${index}\`)
  if (!item || item.type !== 'INSTANCE') continue
  const words = String(item.getPropertyValue('label')).trim()
  if (String(item.getPropertyValue('current')) === 'true') value = key(words)
  const mark = instance.findInstance('icon', { path: [\`item \${index}\`], traverseInstances: true })
  const name = mark && mark.type === 'INSTANCE' ? mark.executeTemplate().metadata.props.name : ''
  items.push(\`\\n    { key: '\${key(words)}', label: '\${quote(words)}', icon: '\${name}', onPress: () => {} },\`)
}

export default {
  example: figma.code\`<BottomNavigation
  value="\${value}"
  items={[\${items.join('')}
  ]}
/>\`,
  imports: [${JSON.stringify(NATIVE_IMPORT('BottomNavigation'))}],
  id: 'bottom-navigation',
  metadata: { nestable: false },
}`, NATIVE_REPO);

  // The rows are Navigation items in the items slot, in order: level nests
  // each one under the last row of the level above. A key joins the labels on
  // the way, since two divisions both have Pools. hrefs, the label and the
  // pictures are written in the handoff (0122, 0144).
  add('SideNavigation.figma.js', 'Side navigation', 'SideNavigation', `
const icons = instance.getEnum('icons', { true: true, false: false })
const header = instance.getEnum('header', { true: true, false: false })
const rowsIn = instance.getSlot('items')
const key = (words) => words.toLowerCase().replace(/[\u2019']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const quote = (words) => words.replace(/'/g, "\\\\'")
const tree = []
const parents = []
let value = ''
const rows = rowsIn ? instance.findLayers((node) => node.type === 'INSTANCE' && node.properties.level !== undefined && node.properties.showArrow !== undefined, { traverseInstances: true }) : []
for (const item of rows) {
  if (item.type !== 'INSTANCE') continue
  const words = String(item.getPropertyValue('label')).trim()
  const level = Math.min(Number(item.getPropertyValue('level')), parents.length + 1)
  parents.length = level - 1
  const parent = parents[level - 2]
  const place = { key: parent ? \`\${parent.key}-\${key(words)}\` : key(words), label: quote(words), icon: '', items: [] }
  if (String(item.getPropertyValue('current')) === 'true') value = place.key
  if (icons && level === 1) {
    const mark = item.findInstance('icon')
    const name = mark && mark.type === 'INSTANCE' ? mark.executeTemplate().metadata.props.name : undefined
    if (name) place.icon = \`, icon: '\${name}'\`
  }
  ;(parent ? parent.items : tree).push(place)
  parents.push(place)
}
const write = (places, indent) => places.map((place) => place.items.length > 0
  ? \`\\n\${indent}{ key: '\${place.key}', label: '\${place.label}'\${place.icon}, items: [\${write(place.items, indent + '  ')}\\n\${indent}] },\`
  : \`\\n\${indent}{ key: '\${place.key}', label: '\${place.label}'\${place.icon}, href: '/\${place.key}' },\`).join('')
const description = header && instance.getBoolean('showDescription') ? \`, description: '\${quote(instance.getString('description'))}'\` : ''
const image = header && instance.getBoolean('showImage') ? ", image: '/image.jpg'" : ''
const selected = header ? \`\\n  header={{ title: '\${quote(instance.getString('title'))}'\${description}\${image} }}\` : ''

export default {
  example: figma.code\`<SideNavigation
  value="\${value}"\${selected}
  items={[\${write(tree, '    ')}
  ]}
/>\`,
  imports: [${JSON.stringify(IMPORT('SideNavigation'))}],
  id: 'side-navigation',
  metadata: { nestable: false },
}`);

  // The actions are exposed Icon buttons, read for their icons; their labels
  // and the menu's items are written in the handoff (0121).
  add('TopAppBar.figma.js', 'Top app bar', 'TopAppBar', `
const back = instance.getEnum('back', { true: true, false: false })
const title = instance.getString('title')
const actions = []
for (const [index, shown] of [[1, instance.getBoolean('showAction1')], [2, instance.getBoolean('showAction2')]]) {
  if (!shown) continue
  const mark = instance.findInstance('icon', { path: [\`action \${index}\`], traverseInstances: true })
  const name = mark && mark.type === 'INSTANCE' ? mark.executeTemplate().metadata.props.name : undefined
  if (name) actions.push(\`\\n    { key: '\${name}', icon: '\${name}', label: 'Name the action', onPress: () => {} },\`)
}
const more = instance.getBoolean('showMore')

export default {
  example: figma.code\`<TopAppBar
  title=\${JSON.stringify(title)}\${back ? \`
  onBack={goBack}\` : ''}\${actions.length ? \`
  actions={[\${actions.join('')}
  ]}\` : ''}\${more ? \`
  menu={[{ key: 'name', label: 'Name the action', onPress: () => {} }]}\` : ''}
/>\`,
  imports: [${JSON.stringify(IMPORT('TopAppBar'))}],
  id: 'top-app-bar',
  metadata: { nestable: false },
}`);

  // Each page is an exposed Page instance: the last one's number is the count
  // and the current one's is the value. href and label are written in the
  // handoff. Web only (0120).
  add('Pagination.figma.js', 'Pagination', 'Pagination', `
let count = 1
let value = 1
for (let index = 1; index <= 5; index += 1) {
  const page = instance.findInstance(\`page \${index}\`)
  if (!page || page.type !== 'INSTANCE') continue
  const number = Number(String(page.getPropertyValue('label')).trim()) || 1
  count = number
  if (String(page.getPropertyValue('current')) === 'true') value = number
}

export default {
  example: figma.code\`<Pagination count={\${count}} value={\${value}} onValueChange={setPage} />\`,
  imports: [${JSON.stringify(IMPORT('Pagination'))}],
  id: 'pagination',
  metadata: { nestable: false },
}`);

  // Each step is an exposed subtle Link, read for its text; href is written in
  // the handoff, so the template writes a placeholder. Figma draws only the
  // arrow of siblings, so the template writes sample pages (0143). Web only (0119).
  add('Breadcrumbs.figma.js', 'Breadcrumbs', 'Breadcrumbs', `
const levels = Number(instance.getEnum('levels', { 1: '1', 2: '2', 3: '3' }))
const current = instance.getString('current')
const siblings = instance.getBoolean('showSiblings')
const quote = (words) => words.replace(/'/g, "\\\\'")
const steps = []
for (let index = 1; index <= levels; index += 1) {
  const step = instance.findInstance(\`step \${index}\`)
  if (!step || step.type !== 'INSTANCE') continue
  steps.push(\`\\n    { label: '\${quote(String(step.getPropertyValue('children')).trim())}', href: '#' },\`)
}
const last = siblings
  ? \`, siblings: [
      { key: 'current', label: '\${quote(current)}', href: '#', current: true },
      { key: 'other', label: 'Name the other page', href: '#' },
    ]\`
  : ''

export default {
  example: figma.code\`<Breadcrumbs
  items={[\${steps.join('')}
    { label: '\${quote(current)}'\${last} },
  ]}
/>\`,
  imports: [${JSON.stringify(IMPORT('Breadcrumbs'))}],
  id: 'breadcrumbs',
  metadata: { nestable: false },
}`);

  // Figma draws the menu open, without its trigger, so the template writes an
  // Icon button with the more icon, the usual trigger. Each item is an exposed
  // Menu item, read for its label, icon, current, danger and disabled; keys are made
  // from the labels. label is written in the handoff (0118).
  add('Menu.figma.js', 'Menu', 'Menu', `
const icons = instance.getEnum('icons', { true: true, false: false })
const shown = [true, true, instance.getBoolean('showItem3'), instance.getBoolean('showItem4')]
const key = (words) => words.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const quote = (words) => words.replace(/'/g, "\\\\'")
const items = []
for (let index = 1; index <= 4; index += 1) {
  if (!shown[index - 1]) continue
  const item = instance.findInstance(\`item \${index}\`)
  if (!item || item.type !== 'INSTANCE') continue
  const words = String(item.getPropertyValue('label')).trim()
  let icon = ''
  if (icons) {
    const mark = instance.findInstance('icon', { path: [\`item \${index}\`], traverseInstances: true })
    const name = mark && mark.type === 'INSTANCE' ? mark.executeTemplate().metadata.props.name : undefined
    if (name) icon = \`, icon: '\${name}'\`
  }
  const current = String(item.getPropertyValue('current')) === 'true' ? ', current: true' : ''
  const danger = String(item.getPropertyValue('danger')) === 'true' ? ', danger: true' : ''
  const disabled = String(item.getPropertyValue('disabled')) === 'true' ? ', disabled: true' : ''
  items.push(\`\\n    { key: '\${key(words)}', label: '\${quote(words)}'\${icon}, onPress: () => {}\${current}\${danger}\${disabled} },\`)
}

export default {
  example: figma.code\`<Menu
  label="Actions"
  trigger={<IconButton icon="more" label="Actions" />}
  items={[\${items.join('')}
  ]}
/>\`,
  imports: [${JSON.stringify(IMPORT('Menu'))}, ${JSON.stringify(IMPORT('IconButton'))}],
  id: 'menu',
  metadata: { nestable: false },
}`);

  // Each tab is an exposed Tab instance, so its label, selected and disabled
  // are read from it, and values are made from the labels. The content slot
  // is the selected tab's; the others get null. label is written in the handoff (0117).
  add('Tabs.figma.js', 'Tabs', 'Tabs', `
const fitted = instance.getEnum('fitted', { true: true, false: false })
const shown = [true, true, instance.getBoolean('showTab3'), instance.getBoolean('showTab4')]
const content = instance.getSlot('content')
const key = (words) => words.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const quote = (words) => words.replace(/'/g, "\\\\'")
const before = []
const after = []
let chosen
for (let index = 1; index <= 4; index += 1) {
  if (!shown[index - 1]) continue
  const tab = instance.findInstance(\`tab \${index}\`)
  if (!tab || tab.type !== 'INSTANCE') continue
  const words = String(tab.getPropertyValue('label')).trim()
  const disabled = String(tab.getPropertyValue('disabled')) === 'true' ? ', disabled: true' : ''
  if (!chosen && String(tab.getPropertyValue('selected')) === 'true') {
    chosen = { value: key(words), label: quote(words) }
    continue
  }
  ;(chosen ? after : before).push(\`\\n    { value: '\${key(words)}', label: '\${quote(words)}', content: null\${disabled} },\`)
}

export default {
  example: chosen
    ? figma.code\`<Tabs\${fitted ? ' fitted' : ''}
  items={[\${before.join('')}
    { value: '\${chosen.value}', label: '\${chosen.label}', content: <>\${content}</> },\${after.join('')}
  ]}
  defaultValue="\${chosen.value}"
/>\`
    : figma.code\`<Tabs\${fitted ? ' fitted' : ''} items={[\${before.join('')}
  ]} />\`,
  imports: [${JSON.stringify(IMPORT('Tabs'))}],
  id: 'tabs',
  metadata: { nestable: false },
}`);

  // One instance is one row: the template writes it as one item. pressable
  // writes onPress as a placeholder; label and href are written in the handoff (0116).
  add('List.figma.js', 'List', 'List', `
const title = instance.getString('title')
const description = instance.getBoolean('showDescription') ? instance.getString('description') : undefined
const leading = instance.getBoolean('showLeading') ? instance.getSlot('leading') : undefined
const trailing = instance.getBoolean('showTrailing') ? instance.getSlot('trailing') : undefined
const pressable = instance.getEnum('pressable', { true: true, false: false })
const disabled = instance.getEnum('disabled', { true: true, false: false })

export default {
  example: figma.code\`<List
  items={[
    {
      key: "1",
      title: \${JSON.stringify(title)},\${description ? \`
      description: \${JSON.stringify(description)},\` : ''}\${leading ? figma.code\`
      leading: <>\${leading}</>,\` : ''}\${trailing ? figma.code\`
      trailing: <>\${trailing}</>,\` : ''}\${pressable ? \`
      onPress: () => {},\` : ''}\${disabled ? \`
      disabled: true,\` : ''}
    },
  ]}
/>\`,
  imports: [${JSON.stringify(IMPORT('List'))}],
  id: 'list',
  metadata: { nestable: false },
}`);

  // One instance is one section: the template writes it as one item, and the
  // value comes from the title. headingLevel is written in the handoff (0115).
  add('Accordion.figma.js', 'Accordion', 'Accordion', `
const title = instance.getString('title')
const expanded = instance.getEnum('expanded', { true: true, false: false })
const content = instance.getSlot('content')
const value = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

export default {
  example: figma.code\`<Accordion
  items={[{ value: "\${value}", title: \${JSON.stringify(title)}, content: <>\${content}</> }]}\${expanded ? \`
  defaultValue={["\${value}"]}\` : ''}
/>\`,
  imports: [${JSON.stringify(IMPORT('Accordion'))}],
  id: 'accordion',
  metadata: { nestable: false },
}`);

  // The exposed icon gives icon through its own template's name; headingLevel is written in the handoff (0114).
  add('EmptyState.figma.js', 'Empty state', 'EmptyState', `
const title = instance.getString('title')
const description = instance.getBoolean('showDescription') ? instance.getString('description') : undefined
const icon = instance.getBoolean('showIcon') ? instance.findInstance('icon') : undefined
const glyph = icon && icon.type === 'INSTANCE' ? icon.executeTemplate().metadata.props.name : undefined
const action = instance.getSlot('action')

export default {
  example: figma.code\`<EmptyState
  title=\${JSON.stringify(title)}\${description ? \`
  description=\${JSON.stringify(description)}\` : ''}\${glyph ? \`
  icon="\${glyph}"\` : ''}
  action={<>\${action}</>}
/>\`,
  imports: [${JSON.stringify(IMPORT('EmptyState'))}],
  id: 'empty-state',
  metadata: { nestable: false },
}`);

  // showRemove writes onRemove as a placeholder, and link writes href and label
  // as placeholders; icon and onPress are written in the handoff (0113, 0147).
  add('Tag.figma.js', 'Tag', 'Tag', `
const label = instance.getString('label')
const tone = instance.getEnum('tone', { neutral: 'neutral', accent: 'accent', info: 'info', success: 'success', warning: 'warning', danger: 'danger', live: 'live' })
const size = instance.getEnum('size', { md: 'md', sm: 'sm' })
const link = instance.getEnum('link', { false: false, true: true })
const removable = !link && instance.getBoolean('showRemove')

export default {
  example: figma.code\`<Tag\${tone === 'neutral' ? '' : \` tone="\${tone}"\`}\${size === 'md' ? '' : \` size="\${size}"\`}\${link ? ' href={href} label={label}' : ''}\${removable ? ' onRemove={remove}' : ''}>\${label}</Tag>\`,
  imports: [${JSON.stringify(IMPORT('Tag'))}],
  id: 'tag',
  metadata: { nestable: true },
}`);

  // Figma takes the initials and code the name: the template writes the initials as the name for the designer to replace; src and decorative are written in the handoff (0112).
  add('Avatar.figma.js', 'Avatar', 'Avatar', `
const initials = instance.getString('initials')
const size = instance.getEnum('size', { sm: 'sm', md: 'md', lg: 'lg' })
const shape = instance.getEnum('shape', { circle: 'circle', square: 'square' })

export default {
  example: figma.code\`<Avatar name=\${JSON.stringify(initials)}\${size === 'md' ? '' : \` size="\${size}"\`}\${shape === 'circle' ? '' : \` shape="\${shape}"\`} />\`,
  imports: [${JSON.stringify(IMPORT('Avatar'))}],
  id: 'avatar',
  metadata: { nestable: true },
}`);

  // decorative is written in the handoff (0111).
  add('Divider.figma.js', 'Divider', 'Divider', `
const orientation = instance.getEnum('orientation', { horizontal: 'horizontal', vertical: 'vertical' })

export default {
  example: figma.code\`<Divider\${orientation === 'vertical' ? ' orientation="vertical"' : ''} />\`,
  imports: [${JSON.stringify(IMPORT('Divider'))}],
  id: 'divider',
  metadata: { nestable: true },
}`);

  // open and onOpenChange are the parent's state, written as a placeholder; screen is Figma's (0110).
  add('Sheet.figma.js', 'Sheet', 'Sheet', `
const title = instance.getString('title')
const description = instance.getBoolean('showDescription') ? instance.getString('description') : undefined
const children = instance.getSlot('children')
const actions = instance.getSlot('actions')
const side = instance.getEnum('side', { bottom: undefined, start: 'start' })

export default {
  example: figma.code\`<Sheet
  title=\${JSON.stringify(title)}\${description ? \`
  description=\${JSON.stringify(description)}\` : ''}\${side ? \`
  side="\${side}"\` : ''}
  open={open}
  onOpenChange={setOpen}
  actions={<>\${actions}</>}
>
  \${children}
</Sheet>\`,
  imports: [${JSON.stringify(IMPORT('Sheet'))}],
  id: 'sheet',
  metadata: { nestable: false },
}`);

  // open and onOpenChange are the parent's state, written as a placeholder (0109).
  add('Dialog.figma.js', 'Dialog', 'Dialog', `
const title = instance.getString('title')
const description = instance.getBoolean('showDescription') ? instance.getString('description') : undefined
const role = instance.getEnum('role', { dialog: 'dialog', alertdialog: 'alertdialog' })
const size = instance.getEnum('size', { sm: 'sm', md: 'md' })
const children = instance.getSlot('children')
const actions = instance.getSlot('actions')

export default {
  example: figma.code\`<Dialog
  title=\${JSON.stringify(title)}\${description ? \`
  description=\${JSON.stringify(description)}\` : ''}\${role === 'alertdialog' ? \`
  role="alertdialog"\` : ''}\${size === 'sm' ? \`
  size="sm"\` : ''}
  open={open}
  onOpenChange={setOpen}
  actions={<>\${actions}</>}
>
  \${children}
</Dialog>\`,
  imports: [${JSON.stringify(IMPORT('Dialog'))}],
  id: 'dialog',
  metadata: { nestable: false },
}`);

  // A toast is shown through useToast; the action's label is the exposed Button's (0108).
  add('Toast.figma.js', 'Toast', 'Toast', `
const message = instance.getString('message')
const tone = instance.getEnum('tone', { info: 'info', success: 'success', warning: 'warning', danger: 'danger' })
const showAction = instance.getBoolean('showAction')
const action = instance.findInstance('action')
const label = action && action.type === 'INSTANCE' ? action.getPropertyValue('children') : 'Undo'

export default {
  example: figma.code\`toast.show({ message: \${JSON.stringify(message)}\${tone === 'info' ? '' : \`, tone: '\${tone}'\`}\${showAction ? \`, action: { label: \${JSON.stringify(label)}, onPress: () => {} }\` : ''} })\`,
  imports: [${JSON.stringify(IMPORT('useToast'))}],
  id: 'toast',
  metadata: { nestable: false },
}`);

  // The trigger is the exposed Icon button, rendered by its own template (0107).
  add('Tooltip.figma.js', 'Tooltip', 'Tooltip', `
const content = instance.getString('content')
const trigger = instance.findInstance('trigger')
let triggerCode
if (trigger && trigger.type === 'INSTANCE') triggerCode = trigger.executeTemplate().example

export default {
  example: figma.code\`<Tooltip content="\${content}">\${triggerCode}</Tooltip>\`,
  imports: [${JSON.stringify(IMPORT('Tooltip'))}],
  id: 'tooltip',
  metadata: { nestable: true },
}`);

  // announce and action are written in the handoff (0106).
  add('Alert.figma.js', 'Alert', 'Alert', `
const tone = instance.getEnum('tone', { info: 'info', success: 'success', warning: 'warning', danger: 'danger' })
const title = instance.getBoolean('showTitle') ? instance.getString('title') : undefined
const message = instance.getString('message')
const dismiss = instance.getBoolean('showDismiss')

export default {
  example: figma.code\`<Alert\${tone === 'info' ? '' : \` tone="\${tone}"\`}\${title ? \` title="\${title}"\` : ''}\${dismiss ? ' onDismiss={() => {}}' : ''}>\${message}</Alert>\`,
  imports: [${JSON.stringify(IMPORT('Alert'))}],
  id: 'alert',
  metadata: { nestable: true },
}`);

  // Figma draws three lines and the xl circle; other lines and sizes are
  // written in the handoff (0105).
  add('Skeleton.figma.js', 'Skeleton', 'Skeleton', `
const shape = instance.getEnum('shape', { text: 'text', block: 'block', circle: 'circle' })

export default {
  example: figma.code\`<Skeleton\${shape === 'text' ? ' lines={3}' : \` shape="\${shape}"\`} />\`,
  imports: [${JSON.stringify(IMPORT('Skeleton'))}],
  id: 'skeleton',
  metadata: { nestable: true },
}`);

  // Status tones draw their own icon in Figma; another icon is written in the
  // handoff (0104).
  add('Badge.figma.js', 'Badge', 'Badge', `
const label = instance.getString('label')
const tone = instance.getEnum('tone', { neutral: 'neutral', accent: 'accent', info: 'info', success: 'success', warning: 'warning', danger: 'danger', live: 'live' })
const variant = instance.getEnum('variant', { subtle: 'subtle', solid: 'solid' })
const size = instance.getEnum('size', { sm: 'sm', md: 'md' })
const showIcon = instance.getBoolean('showIcon')
const status = ['info', 'success', 'warning', 'danger'].includes(tone)

export default {
  example: figma.code\`<Badge\${tone === 'neutral' ? '' : \` tone="\${tone}"\`}\${variant === 'subtle' ? '' : \` variant="\${variant}"\`}\${size === 'md' ? '' : \` size="\${size}"\`}\${status && !showIcon ? ' showIcon={false}' : ''}>\${label}</Badge>\`,
  imports: [${JSON.stringify(IMPORT('Badge'))}],
  id: 'badge',
  metadata: { nestable: true },
}`);

  // Figma's progress is the value out of 100; the shown words become a
  // formatValue only when they are not the percentage (0103).
  add('ProgressBar.figma.js', 'Progress bar', 'ProgressBar', `
const label = instance.getString('label')
const progress = instance.getEnum('progress', { '0': '0', '25': '25', '40': '40', '50': '50', '75': '75', '100': '100' })
const shown = instance.getString('shown')
const description = instance.getBoolean('showDescription') ? instance.getString('description') : undefined
const format = shown === progress + '%' ? '' : \` formatValue={() => \${JSON.stringify(shown)}}\`

export default {
  example: figma.code\`<ProgressBar label="\${label}" value={\${progress}}\${format}\${description ? \` description="\${description}"\` : ''} />\`,
  imports: [${JSON.stringify(IMPORT('ProgressBar'))}],
  id: 'progress-bar',
  metadata: { nestable: true },
}`);

  // Figma draws accent, the default color (0102); the label is written in the
  // handoff.
  add('Spinner.figma.js', 'Spinner', 'Spinner', `
const size = instance.getEnum('size', { sm: 'sm', md: 'md', lg: 'lg', xl: 'xl' })

export default {
  example: figma.code\`<Spinner\${size === 'md' ? '' : \` size="\${size}"\`} label="Loading" />\`,
  imports: [${JSON.stringify(IMPORT('Spinner'))}],
  id: 'spinner',
  metadata: { nestable: true },
}`);

  // state and filled are Figma's alone (0101); showLabel off is hideLabel.
  // Figma's text becomes defaultValue when filled, or the placeholder.
  add('SearchField.figma.js', 'Search field', 'SearchField', `
const label = instance.getString('label')
const size = instance.getEnum('size', { sm: 'sm', md: 'md', lg: 'lg' })
const filled = instance.getEnum('filled', { true: true, false: false })
const disabled = instance.getEnum('disabled', { true: true, false: false })
const hideLabel = !instance.getBoolean('showLabel')
const description = instance.getBoolean('showDescription') ? instance.getString('description') : undefined
const words = filled ? instance.getString('value') : instance.getString('placeholder')
const text = (name, value) => (value ? \` \${name}="\${value}"\` : '')

export default {
  example: figma.code\`<SearchField label="\${label}"\${hideLabel ? ' hideLabel' : ''}\${text(filled ? 'defaultValue' : 'placeholder', words)}\${size === 'md' ? '' : \` size="\${size}"\`}\${text('description', description)}\${disabled ? ' disabled' : ''} onSearch={search} />\`,
  imports: [${JSON.stringify(IMPORT('SearchField'))}],
  id: 'search-field',
  metadata: { nestable: true },
}`);

  // state and invalid are Figma's alone (0142): invalid draws the error, which
  // code shows when error is set, or by itself for a date it cannot take. Code
  // adds the example at the end of the description, so the snippet leaves it
  // out. Figma's value is the date as read; it becomes "YYYY-MM-DD".
  add('DatePicker.figma.js', 'Date picker', 'DatePicker', `
const label = instance.getString('label')
const shown = instance.getString('value').trim().match(/^([A-Z][a-z]+) (\\d{1,2}), (\\d{4})$/)
const size = instance.getEnum('size', { sm: 'sm', md: 'md', lg: 'lg' })
const invalid = instance.getEnum('invalid', { true: true, false: false })
const disabled = instance.getEnum('disabled', { true: true, false: false })
const required = instance.getBoolean('required')
const description = instance.getString('description').replace(/\\s*For example, [^ ]+$/, '')
const error = invalid ? instance.getString('error') : undefined
const month = shown ? ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'].indexOf(shown[1]) + 1 : 0
const two = (number) => String(number).padStart(2, '0')
const date = month ? shown[3] + '-' + two(month) + '-' + two(shown[2]) : undefined
const text = (name, words) => (words ? \` \${name}="\${words}"\` : '')

export default {
  example: figma.code\`<DatePicker label="\${label}"\${text('defaultValue', date)}\${size === 'md' ? '' : \` size="\${size}"\`}\${text('description', description)}\${text('error', error)}\${required ? ' required' : ''}\${disabled ? ' disabled' : ''} />\`,
  imports: [${JSON.stringify(IMPORT('DatePicker'))}],
  id: 'date-picker',
  metadata: { nestable: true },
}`);

  // state is Figma's alone (0100). Figma's value is the shown words; when it
  // is a plain number it becomes defaultValue, and min, max and step are
  // written in the handoff.
  add('Slider.figma.js', 'Slider', 'Slider', `
const label = instance.getString('label')
const shown = instance.getString('value').trim()
const disabled = instance.getEnum('disabled', { true: true, false: false })
const description = instance.getBoolean('showDescription') ? instance.getString('description') : undefined
const number = /^-?\\d+(\\.\\d+)?$/.test(shown) ? shown : undefined

export default {
  example: figma.code\`<Slider label="\${label}" min={0} max={100}\${number ? \` defaultValue={\${number}}\` : ''}\${description ? \` description="\${description}"\` : ''}\${disabled ? ' disabled' : ''} />\`,
  imports: [${JSON.stringify(IMPORT('Slider'))}],
  id: 'slider',
  metadata: { nestable: true },
}`);

  // state is Figma's alone (0099).
  add('Switch.figma.js', 'Switch', 'Switch', `
const label = instance.getString('label')
const checked = instance.getEnum('checked', { true: true, false: false })
const disabled = instance.getEnum('disabled', { true: true, false: false })
const description = instance.getBoolean('showDescription') ? instance.getString('description') : undefined

export default {
  example: figma.code\`<Switch label="\${label}"\${checked ? ' defaultChecked' : ''}\${description ? \` description="\${description}"\` : ''}\${disabled ? ' disabled' : ''} />\`,
  imports: [${JSON.stringify(IMPORT('Switch'))}],
  id: 'switch',
  metadata: { nestable: true },
}`);

  // invalid is Figma's alone (0098): it draws the error, which code shows when
  // error is set. Each option is an exposed Radio instance, so its label and
  // checked are read from it, and values are made from the labels.
  add('RadioGroup.figma.js', 'Radio group', 'RadioGroup', `
const label = instance.getString('label')
const direction = instance.getEnum('direction', { vertical: 'vertical', horizontal: 'horizontal' })
const invalid = instance.getEnum('invalid', { true: true, false: false })
const disabled = instance.getEnum('disabled', { true: true, false: false })
const required = instance.getBoolean('required')
const description = instance.getBoolean('showDescription') ? instance.getString('description') : undefined
const error = invalid ? instance.getString('error') : undefined
const count = instance.getBoolean('showOption3') ? 3 : 2
const key = (words) => words.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const quote = (words) => words.replace(/'/g, "\\\\'")
const options = []
let chosen
for (let index = 1; index <= count; index += 1) {
  const option = instance.findInstance(\`option \${index}\`)
  if (!option || option.type !== 'INSTANCE') continue
  const words = String(option.getPropertyValue('label')).trim()
  options.push(\`{ value: '\${key(words)}', label: '\${quote(words)}' }\`)
  if (String(option.getPropertyValue('checked')) === 'true' && !chosen) chosen = key(words)
}
const text = (name, words) => (words ? \` \${name}="\${words}"\` : '')

export default {
  example: figma.code\`<RadioGroup label="\${label}" options={[\${options.join(', ')}]}\${chosen ? \` defaultValue="\${chosen}"\` : ''}\${direction === 'vertical' ? '' : ' direction="horizontal"'}\${text('description', description)}\${text('error', error)}\${required ? ' required' : ''}\${disabled ? ' disabled' : ''} />\`,
  imports: [${JSON.stringify(IMPORT('RadioGroup'))}],
  id: 'radio-group',
  metadata: { nestable: true },
}`);

  // state and invalid are Figma's alone (0097): invalid draws the error, which
  // code shows when error is set. checked=mixed is indeterminate.
  add('Checkbox.figma.js', 'Checkbox', 'Checkbox', `
const label = instance.getString('label')
const hideLabel = !instance.getBoolean('showLabel')
const checked = instance.getEnum('checked', { false: 'false', true: 'true', mixed: 'mixed' })
const invalid = instance.getEnum('invalid', { true: true, false: false })
const disabled = instance.getEnum('disabled', { true: true, false: false })
const required = instance.getBoolean('required')
const description = instance.getBoolean('showDescription') ? instance.getString('description') : undefined
const error = invalid ? instance.getString('error') : undefined
const text = (name, words) => (words ? \` \${name}="\${words}"\` : '')

export default {
  example: figma.code\`<Checkbox label="\${label}"\${hideLabel ? ' hideLabel' : ''}\${checked === 'true' ? ' defaultChecked' : ''}\${checked === 'mixed' ? ' indeterminate' : ''}\${text('description', description)}\${text('error', error)}\${required ? ' required' : ''}\${disabled ? ' disabled' : ''} />\`,
  imports: [${JSON.stringify(IMPORT('Checkbox'))}],
  id: 'checkbox',
  metadata: { nestable: true },
}`);

  // state and invalid are Figma's alone (0096): invalid draws the error, which
  // code shows when error is set. Figma draws the chosen option's label in
  // value; the options are written in the handoff, so the snippet lists that
  // one, with a value made from its label.
  add('Combobox.figma.js', 'Combobox', 'Combobox', `
const label = instance.getString('label')
const value = instance.getString('value').trim()
const size = instance.getEnum('size', { sm: 'sm', md: 'md', lg: 'lg' })
const invalid = instance.getEnum('invalid', { true: true, false: false })
const disabled = instance.getEnum('disabled', { true: true, false: false })
const required = instance.getBoolean('required')
const description = instance.getBoolean('showDescription') ? instance.getString('description') : undefined
const error = invalid ? instance.getString('error') : undefined
const key = value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const text = (name, words) => (words ? \` \${name}="\${words}"\` : '')

export default {
  example: figma.code\`<Combobox label="\${label}" options={[{ value: '\${key}', label: '\${value.replace(/'/g, "\\\\'")}' }]} defaultValue="\${key}"\${size === 'md' ? '' : \` size="\${size}"\`}\${text('description', description)}\${text('error', error)}\${required ? ' required' : ''}\${disabled ? ' disabled' : ''} />\`,
  imports: [${JSON.stringify(IMPORT('Combobox'))}],
  id: 'combobox',
  metadata: { nestable: true },
}`);

  // state and invalid are Figma's alone (0095): invalid draws the error, which
  // code shows when error is set. Figma draws the chosen option's label in
  // value; the options are written in the handoff, so the snippet lists that
  // one, with a value made from its label.
  add('Select.figma.js', 'Select', 'Select', `
const label = instance.getString('label')
const value = instance.getString('value').trim()
const size = instance.getEnum('size', { sm: 'sm', md: 'md', lg: 'lg' })
const invalid = instance.getEnum('invalid', { true: true, false: false })
const disabled = instance.getEnum('disabled', { true: true, false: false })
const required = instance.getBoolean('required')
const description = instance.getBoolean('showDescription') ? instance.getString('description') : undefined
const error = invalid ? instance.getString('error') : undefined
const key = value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const text = (name, words) => (words ? \` \${name}="\${words}"\` : '')

export default {
  example: figma.code\`<Select label="\${label}" options={[{ value: '\${key}', label: '\${value.replace(/'/g, "\\\\'")}' }]} defaultValue="\${key}"\${size === 'md' ? '' : \` size="\${size}"\`}\${text('description', description)}\${text('error', error)}\${required ? ' required' : ''}\${disabled ? ' disabled' : ''} />\`,
  imports: [${JSON.stringify(IMPORT('Select'))}],
  id: 'select',
  metadata: { nestable: true },
}`);

  // state and invalid are Figma's alone (0094): invalid draws the error, which
  // code shows when error is set. The count stands for maxLength: the template
  // reads the limit from its words, such as "68 of 500 characters".
  add('TextArea.figma.js', 'TextArea', 'TextArea', `
const label = instance.getString('label')
const value = instance.getString('value')
const invalid = instance.getEnum('invalid', { true: true, false: false })
const disabled = instance.getEnum('disabled', { true: true, false: false })
const required = instance.getBoolean('required')
const description = instance.getBoolean('showDescription') ? instance.getString('description') : undefined
const error = invalid ? instance.getString('error') : undefined
const limit = instance.getBoolean('showCount') ? (instance.getString('count').match(/of (\\d+)/) || [])[1] : undefined
const text = (name, words) => (words ? \` \${name}="\${words.replace(/\\n/g, '\\\\n')}"\` : '')

export default {
  example: figma.code\`<TextArea label="\${label}"\${text('defaultValue', value.trim())}\${text('description', description)}\${text('error', error)}\${limit ? \` maxLength={\${limit}}\` : ''}\${required ? ' required' : ''}\${disabled ? ' disabled' : ''} />\`,
  imports: [${JSON.stringify(IMPORT('TextArea'))}],
  id: 'text-area',
  metadata: { nestable: true },
}`);

  // state and invalid are Figma's alone (0093): invalid draws the error, which
  // code shows when error is set. Only password looks different among the
  // types, so showPasswordButton stands for type="password".
  const fieldSize = prop(metadata, 'TextField', 'size');
  add('TextField.figma.js', 'TextField', 'TextField', `
const label = instance.getString('label')
const hideLabel = !instance.getBoolean('showLabel')
const value = instance.getString('value')
const size = instance.getEnum('size', ${JSON.stringify(identity(fieldSize.values))})
const invalid = instance.getEnum('invalid', { true: true, false: false })
const disabled = instance.getEnum('disabled', { true: true, false: false })
const required = instance.getBoolean('required')
const description = instance.getBoolean('showDescription') ? instance.getString('description') : undefined
const error = invalid ? instance.getString('error') : undefined
const prefix = instance.getBoolean('showPrefix') ? instance.getString('prefix') : undefined
const suffix = instance.getBoolean('showSuffix') ? instance.getString('suffix') : undefined
const password = instance.getBoolean('showPasswordButton')
const glyph = instance.getBoolean('showIconStart') ? instance.getInstanceSwap('iconStart') : undefined
const iconStart = glyph && glyph.type === 'INSTANCE' ? glyph.executeTemplate().metadata.props.name : undefined
const text = (name, words) => (words ? \` \${name}="\${words}"\` : '')

export default {
  example: figma.code\`<TextField label="\${label}"\${hideLabel ? ' hideLabel' : ''}\${password ? ' type="password"' : ''}\${size === '${fieldSize.default}' ? '' : \` size="\${size}"\`}\${text('defaultValue', value)}\${text('description', description)}\${text('error', error)}\${text('iconStart', iconStart)}\${text('prefix', prefix)}\${text('suffix', suffix)}\${required ? ' required' : ''}\${disabled ? ' disabled' : ''} />\`,
  imports: [${JSON.stringify(IMPORT('TextField'))}],
  id: 'text-field',
  metadata: { nestable: true },
}`);

  return files;
}

// The library's file key stays out of the repo (0029): the url comments name a
// placeholder, which figma.config.json, written here, replaces.
export function config(fileKey) {
  return {
    codeConnect: {
      include: ['*.figma.js'],
      label: 'React',
      documentUrlSubstitutions: { SQUILP_LIBRARY: fileKey },
    },
  };
}

if (argv[1] === fileURLToPath(import.meta.url)) {
  const local = new URL('../../tokens/figma/tokens.config.local.json', import.meta.url);
  if (!existsSync(local)) throw new Error('No packages/tokens/figma/tokens.config.local.json: it holds the library file key (0050)');
  const { figmaFile } = JSON.parse(readFileSync(local, 'utf8'));
  const out = fileURLToPath(new URL('./dist/code-connect/', import.meta.url));
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  const files = templates(await loadInputs());
  for (const [file, text] of Object.entries(files)) writeFileSync(join(out, file), text);
  writeFileSync(join(out, 'figma.config.json'), `${JSON.stringify(config(figmaFile), null, 2)}\n`);
  console.log(`Wrote ${Object.keys(files).length} templates to figma/dist/code-connect/.`);
}
