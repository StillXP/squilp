// Writes figma/dist/<Page>.js, one Plugin API script per component page of the
// Figma library, which an agent runs unchanged through the official Figma MCP
// (decision records 0046 and 0072). Each script builds or updates its page from
// the component metadata, the icon map and the value lists in @squilp/core, and
// binds every value to the variables and text styles the token sync made.
// Run the pages in this order: Grid, Text, Heading, Icon, Stack. Stack's sample
// content uses Text, Heading and Icon.
import console from 'node:console';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { argv } from 'node:process';
import { fileURLToPath } from 'node:url';
import { buildIcons } from '../icons/build.js';

const DOCS = 'https://squilp.vercel.app/components/';

// How each code prop reaches Figma (0029: Props puts Figma properties next to
// code props and says where they differ). The test checks these against the
// metadata, so a new prop needs a row here.
export const figmaProps = {
  Text: {
    children: { figma: 'children (text property)' },
    variant: { figma: 'variant (variant property)' },
    color: { figma: 'The text layer’s fill variable', differs: 'Not a property: set the fill of the children layer to color/text/<role>.' },
    as: { figma: 'None', differs: 'Web only: whether the text is a paragraph or a span changes nothing you can see.' },
  },
  Heading: {
    children: { figma: 'children (text property)' },
    level: { figma: 'None', differs: 'Not a property: the level sets the page outline, not the look. Note it in the handoff.' },
    size: { figma: 'size (variant property)', differs: 'Figma has no level to take a size from: pick the size the level gets, 1 xl, 2 lg, 3 md, 4 sm, 5 and 6 xs.' },
  },
  Icon: {
    name: { figma: 'name (instance swap property)', differs: 'Picks an icon component from Icons/ rather than a value.' },
    size: { figma: 'size (variant property)' },
    filled: { figma: 'filled, on the nested icon', differs: 'Shown under the nested icon in the properties panel.' },
    color: { figma: 'The glyph layer’s fill variable', differs: 'Not a property: set the fill of the glyph layer to color/text/<role>. Figma has no current: match the text beside it.' },
    label: { figma: 'None', differs: 'Not in Figma: note the label in the handoff when the icon carries meaning.' },
  },
  Stack: {
    children: { figma: 'children (slot)' },
    direction: { figma: 'direction (variant property)' },
    gap: { figma: 'gap (variant property)', differs: 'Figma adds none for no gap, which code expresses by leaving gap out.' },
    align: { figma: 'The slot’s auto layout alignment', differs: 'Not a property, to keep the set at 11 variants: it resets when direction or gap changes. Code’s default is stretch: set the children to fill.' },
    justify: { figma: 'The slot’s auto layout alignment', differs: 'Not a property, for the same reason. between is Figma’s space between.' },
    wrap: { figma: 'The slot’s wrap setting', differs: 'Not a property, for the same reason.' },
  },
  Grid: {
    children: { figma: 'A frame’s children' },
    columns: { figma: 'A layout grid style', differs: 'No component: Figma cannot follow a frame’s own width. Use layout/compact, layout/medium or layout/expanded for the layout grid’s columns, or a custom grid for a count of your own.' },
    gap: { figma: 'The frame’s auto layout gap', differs: 'Bind the row gap to space/stack/<gap> and the column gap to space/inline/<gap>. Without a gap, use the layout grid’s gutter variable.' },
  },
};

const textStyleFor = (variant) => variant.replace('-', '/');
const headingStyleFor = (size) => (size === 'display' ? 'display' : `heading/${size}`);

function propRows(name, props) {
  return props.map((prop) => {
    const row = figmaProps[name][prop.name];
    if (!row) throw new Error(`${name}: no Figma row for the ${prop.name} prop`);
    return { prop: prop.name, figma: row.figma, differs: row.differs ?? '' };
  });
}

function docsFor(metadata) {
  return {
    summary: metadata.summary,
    status: `${metadata.status[0].toUpperCase()}${metadata.status.slice(1)}. Built from the code by packages/core/figma: never edit it by hand.`,
    link: `${DOCS}${metadata.name.toLowerCase()}/`,
    when: metadata.usage.when,
    whenNot: metadata.usage.whenNot.map(({ situation, instead }) => `${situation} Use ${instead}.`),
    role: metadata.accessibility.role,
  };
}

// The data each page script runs on. lists are the value lists from the built
// @squilp/core; metadata maps component names to their metadata files.
export function pages({ metadata, icons, lists }) {
  const prop = (name, propName) => metadata[name].api.props.find((p) => p.name === propName);
  const base = (name) => ({ name, docs: docsFor(metadata[name]), props: propRows(name, metadata[name].api.props) });

  const textVariant = prop('Text', 'variant');
  const iconSize = prop('Icon', 'size');
  return [
    { ...base('Grid'), kind: 'grid', gridStyles: ['layout/compact', 'layout/medium', 'layout/expanded'], gaps: lists.gridGaps },
    {
      ...base('Text'),
      kind: 'text',
      variants: [textVariant.default, ...textVariant.values.filter((v) => v !== textVariant.default)].map((v) => ({ value: v, style: textStyleFor(v) })),
      sample: 'Text',
    },
    {
      ...base('Heading'),
      kind: 'heading',
      variants: [lists.headingSizeForLevel[1], ...lists.headingSizes.filter((s) => s !== lists.headingSizeForLevel[1])].map((v) => ({ value: v, style: headingStyleFor(v) })),
      sample: 'Heading',
    },
    {
      ...base('Icon'),
      kind: 'icon',
      sizes: [iconSize.default, ...iconSize.values.filter((v) => v !== iconSize.default)],
      // filled is left out where it is the outlined path, to fit use_figma's 50,000 characters.
      icons: icons.map(({ name, symbol, description, path, filled }) => ({ name, symbol, description, path, ...(filled === path ? {} : { filled }) })),
    },
    {
      ...base('Stack'),
      kind: 'stack',
      variants: [
        ...['none', ...lists.verticalGaps].map((gap) => ({ direction: 'vertical', gap, variable: gap === 'none' ? null : `space/stack/${gap}` })),
        ...['none', ...lists.horizontalGaps].map((gap) => ({ direction: 'horizontal', gap, variable: gap === 'none' ? null : `space/inline/${gap}` })),
      ],
    },
  ];
}

/* global figma -- the Plugin API global, inside Figma */
// Runs inside Figma. PAGE is replaced with one entry of pages().
async function inFigma(PAGE) {
  const created = [];
  const updated = [];
  const removed = [];

  const variables = {};
  for (const variable of await figma.variables.getLocalVariablesAsync()) variables[variable.name] = variable;
  const variable = (name) => {
    if (!variables[name]) throw new Error(`No ${name} variable: run the token sync first`);
    return variables[name];
  };
  const textStyles = {};
  for (const style of await figma.getLocalTextStylesAsync()) textStyles[style.name] = style;
  const textStyle = (name) => {
    if (!textStyles[name]) throw new Error(`No ${name} text style: run the token sync first`);
    return textStyles[name];
  };
  for (const style of Object.values(textStyles)) await figma.loadFontAsync(style.fontName);
  const paint = (name) => figma.variables.setBoundVariableForPaint({ type: 'SOLID', color: { r: 0, g: 0, b: 0 } }, 'color', variable(name));
  const bind = (node, fields, name) => {
    for (const field of fields) node.setBoundVariable(field, variable(name));
  };

  // The page: after the components divider, in alphabetical order (0029).
  const divider = figma.root.children.find((page) => page.name === '——— COMPONENTS ———');
  if (!divider) throw new Error('No ——— COMPONENTS ——— page');
  let page = figma.root.children.find((candidate) => candidate.name === PAGE.name);
  if (!page) {
    page = figma.createPage();
    page.name = PAGE.name;
    created.push(`page ${PAGE.name}`);
  }
  const siblings = figma.root.children.filter((candidate) => candidate !== page);
  let at = siblings.indexOf(divider) + 1;
  while (at < siblings.length && siblings[at].name.localeCompare(PAGE.name) < 0) at += 1;
  figma.root.insertChild(at, page);
  await figma.setCurrentPageAsync(page);

  // The component pages of other components, for instances (Stack's samples).
  const setOn = async (pageName, setName) => {
    const other = figma.root.children.find((candidate) => candidate.name === pageName);
    if (!other) throw new Error(`No ${pageName} page: run its script first`);
    await other.loadAsync();
    const set = other.findOne((node) => node.type === 'COMPONENT_SET' && node.name === setName);
    if (!set) throw new Error(`No ${setName} component on the ${pageName} page: run its script first`);
    return set;
  };
  const propertyKey = (set, name) => Object.keys(set.componentPropertyDefinitions).find((key) => key.split('#')[0] === name);

  const text = async (characters, style, color, name) => {
    const node = figma.createText();
    node.fontName = textStyle(style).fontName;
    node.characters = characters;
    await node.setTextStyleIdAsync(textStyle(style).id);
    node.fills = [paint(color)];
    if (name) node.name = name;
    return node;
  };
  // A text that wraps at its parent's width. The parent is an auto layout frame.
  const paragraph = async (parent, characters, style, color, name) => {
    const node = await text(characters, style, color, name);
    parent.appendChild(node);
    node.layoutSizingHorizontal = 'FILL';
    node.textAutoResize = 'HEIGHT';
    return node;
  };
  const column = (name, gap) => {
    const frame = figma.createAutoLayout('VERTICAL', { name });
    frame.fills = [];
    bind(frame, ['itemSpacing'], gap);
    return frame;
  };
  const fillWidth = (parent, child) => {
    parent.appendChild(child);
    child.layoutSizingHorizontal = 'FILL';
    return child;
  };

  // A documentation frame: the page header of the foundations pages, then sections.
  const docFrame = async (name, overline, title, intro) => {
    for (const old of page.children.filter((node) => node.name === name)) {
      old.remove();
      removed.push(name);
    }
    const frame = figma.createAutoLayout('VERTICAL', { name });
    frame.counterAxisSizingMode = 'FIXED';
    frame.resize(900, frame.height);
    frame.fills = [paint('color/background/page')];
    bind(frame, ['paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft'], 'space/12');
    bind(frame, ['itemSpacing'], 'space/8');
    const header = fillWidth(frame, column('Header', 'space/3'));
    await paragraph(header, overline, 'overline', 'color/text/muted', 'Overline');
    await paragraph(header, title, 'heading/xl', 'color/text/default', 'Title');
    if (intro) await paragraph(header, intro, 'body/md', 'color/text/muted', 'Intro');
    page.appendChild(frame);
    created.push(name);
    return frame;
  };
  const section = async (frame, title, lines) => {
    const group = fillWidth(frame, column(title, 'space/2'));
    await paragraph(group, title, 'heading/sm', 'color/text/default', 'Title');
    for (const line of lines) await paragraph(group, line, 'body/md', 'color/text/default');
    return group;
  };

  const docs = async () => {
    const frame = await docFrame(`Docs / ${PAGE.name}`, 'COMPONENTS', PAGE.name, PAGE.docs.summary);
    const header = frame.findChild((node) => node.name === 'Header');
    await paragraph(header, `${PAGE.docs.status} Docs: ${PAGE.docs.link}`, 'label/md', 'color/text/muted', 'Status');
    await section(frame, 'When to use', PAGE.docs.when);
    await section(frame, 'When not to use', PAGE.docs.whenNot);
    await section(frame, 'Accessibility', [PAGE.docs.role]);
    return frame;
  };

  const props = async () => {
    const frame = await docFrame(`Props / ${PAGE.name}`, 'PROPS', `${PAGE.name} in code and in Figma`, 'Each code prop, the Figma property or setting that stands in for it, and where they differ.');
    const table = fillWidth(frame, column('Table', 'space/4'));
    const row = async (cells, style, name) => {
      const line = figma.createAutoLayout('HORIZONTAL', { name });
      line.fills = [];
      bind(line, ['itemSpacing'], 'space/4');
      fillWidth(table, line);
      for (const [index, cell] of cells.entries()) {
        const node = await text(cell, style, index === 0 ? 'color/text/default' : 'color/text/muted');
        line.appendChild(node);
        node.resize([140, 240, 380][index], node.height);
        node.textAutoResize = 'HEIGHT';
      }
    };
    await row(['Code prop', 'Figma', 'Where they differ'], 'label/md', 'Head');
    for (const { prop, figma: where, differs } of PAGE.props) await row([prop, where, differs || 'The same.'], 'body/sm', prop);
    return frame;
  };

  // A component set, built or updated in place so instances keep their link.
  // specs: [{ name, build(component) }], the default first. A build reuses the
  // layers it finds, so instances elsewhere keep their overrides.
  const upsertSet = async (setName, specs, parent, description) => {
    let set = parent.findOne((node) => node.type === 'COMPONENT_SET' && node.name === setName);
    const existing = new Map(set ? set.children.map((child) => [child.name, child]) : []);
    const components = [];
    for (const spec of specs) {
      let component = existing.get(spec.name);
      if (!component) {
        component = figma.createComponent();
        component.name = spec.name;
        if (set) set.appendChild(component);
      }
      existing.delete(spec.name);
      await spec.build(component);
      components.push(component);
    }
    for (const extra of existing.values()) {
      removed.push(`${setName} ${extra.name}`);
      extra.remove();
    }
    if (set) {
      updated.push(setName);
    } else {
      set = figma.combineAsVariants(components, parent);
      set.name = setName;
      created.push(setName);
    }
    components.forEach((component, index) => set.insertChild(index, component));
    set.description = description;
    return set;
  };
  const arrange = (set, columns) => {
    set.layoutMode = 'HORIZONTAL';
    set.layoutWrap = 'WRAP';
    set.primaryAxisSizingMode = 'FIXED';
    set.counterAxisSizingMode = 'AUTO';
    set.counterAxisAlignItems = 'CENTER';
    bind(set, ['paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft', 'itemSpacing', 'counterAxisSpacing'], 'space/6');
    const widest = Math.max(...set.children.map((child) => child.width));
    set.resize(48 + columns * widest + (columns - 1) * 24, set.height);
  };
  // A grid with one row per value of the first property, for sets whose
  // variants differ in size so much that wrapping mixes the rows.
  const arrangeRows = (set) => {
    set.layoutMode = 'NONE';
    const rows = [...new Set(set.children.map((child) => child.name.split(',')[0]))];
    const cellWidth = Math.max(...set.children.map((child) => child.width)) + 24;
    const cellHeight = Math.max(...set.children.map((child) => child.height)) + 24;
    const columns = Math.max(...rows.map((row) => set.children.filter((child) => child.name.split(',')[0] === row).length));
    for (const [rowIndex, row] of rows.entries()) {
      set.children.filter((child) => child.name.split(',')[0] === row).forEach((child, index) => {
        child.x = 24 + index * cellWidth;
        child.y = 24 + rowIndex * cellHeight;
      });
    }
    set.resizeWithoutConstraints(24 + columns * cellWidth, 24 + rows.length * cellHeight);
  };
  const clear = (node) => {
    for (const child of [...node.children]) child.remove();
  };

  // Text and Heading: one variant per text style, with a children text property.
  const textLike = async (property) => {
    const set = await upsertSet(
      PAGE.name,
      PAGE.variants.map(({ value, style }) => ({
        name: `${property}=${value}`,
        build: async (component) => {
          component.layoutMode = 'HORIZONTAL';
          component.primaryAxisSizingMode = 'AUTO';
          component.counterAxisSizingMode = 'AUTO';
          component.fills = [];
          let layer = component.findChild((node) => node.type === 'TEXT' && node.name === 'children');
          if (layer) {
            await layer.setTextStyleIdAsync(textStyle(style).id);
            layer.fills = [paint('color/text/default')];
          } else {
            layer = await text(PAGE.sample, style, 'color/text/default', 'children');
            component.appendChild(layer);
          }
          for (const extra of component.children.filter((node) => node !== layer)) extra.remove();
        },
      })),
      page,
      `${PAGE.docs.summary} ${PAGE.docs.link}`,
    );
    const key = propertyKey(set, 'children') ?? set.addComponentProperty('children', 'TEXT', PAGE.sample);
    for (const component of set.children) component.findChild((node) => node.name === 'children').componentPropertyReferences = { characters: key };
    arrange(set, 3);
    return set;
  };

  const icon = async () => {
    // The icons themselves, one set each, outlined and filled, for the name swap.
    let library = page.findOne((node) => node.type === 'SECTION' && node.name === 'Icons');
    if (!library) {
      library = figma.createSection();
      library.name = 'Icons';
      page.appendChild(library);
    }
    const glyphs = [];
    for (const entry of PAGE.icons) {
      const set = await upsertSet(
        `Icons/${entry.name}`,
        [false, true].map((filled) => ({
          name: `filled=${filled}`,
          build: async (component) => {
            component.resizeWithoutConstraints(24, 24);
            component.fills = [];
            const svg = figma.createNodeFromSvg(`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 -960 960 960"><path d="${filled ? (entry.filled ?? entry.path) : entry.path}"/></svg>`);
            const drawn = figma.flatten(svg.children, svg);
            const at = { x: drawn.x, y: drawn.y };
            let glyph = component.findChild((node) => node.type === 'VECTOR' && node.name === 'glyph');
            if (glyph) {
              await glyph.setVectorNetworkAsync(drawn.vectorNetwork);
            } else {
              glyph = drawn;
              component.appendChild(glyph);
              glyph.name = 'glyph';
              glyph.fills = [paint('color/text/default')];
            }
            glyph.x = at.x;
            glyph.y = at.y;
            svg.remove();
            glyph.constraints = { horizontal: 'SCALE', vertical: 'SCALE' };
            for (const extra of component.children.filter((node) => node !== glyph)) extra.remove();
          },
        })),
        library,
        `${entry.description} Material Symbols Rounded: ${entry.symbol}.`,
      );
      set.layoutMode = 'HORIZONTAL';
      set.primaryAxisSizingMode = 'AUTO';
      set.counterAxisSizingMode = 'AUTO';
      bind(set, ['paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft', 'itemSpacing'], 'space/3');
      glyphs.push(set);
    }
    library.findChildren((node) => node.type === 'COMPONENT_SET' && !glyphs.includes(node)).forEach((extra) => {
      removed.push(extra.name);
      extra.remove();
    });
    glyphs.forEach((set, index) => {
      set.x = 40 + (index % 6) * 140;
      set.y = 40 + Math.floor(index / 6) * 80;
    });
    library.resizeWithoutConstraints(40 + 6 * 140, 40 + Math.ceil(glyphs.length / 6) * 80);

    const first = glyphs[0].defaultVariant;
    const set = await upsertSet(
      'Icon',
      PAGE.sizes.map((size) => ({
        name: `size=${size}`,
        build: async (component) => {
          component.layoutMode = 'NONE';
          component.fills = [];
          bind(component, ['width', 'height'], `size/icon/${size}`);
          let nested = component.findChild((node) => node.type === 'INSTANCE' && node.name === 'icon');
          if (!nested) {
            nested = first.createInstance();
            component.appendChild(nested);
          }
          for (const extra of component.children.filter((node) => node !== nested)) extra.remove();
          nested.resize(component.width, component.height);
          nested.constraints = { horizontal: 'SCALE', vertical: 'SCALE' };
          nested.name = 'icon';
          nested.isExposedInstance = true;
        },
      })),
      page,
      `${PAGE.docs.summary} Swap name for the icon, set filled on the nested icon. ${PAGE.docs.link}`,
    );
    const preferredValues = glyphs.map((glyph) => ({ type: 'COMPONENT_SET', key: glyph.key }));
    let key = propertyKey(set, 'name');
    if (key) set.editComponentProperty(key, { defaultValue: first.id, preferredValues });
    else key = set.addComponentProperty('name', 'INSTANCE_SWAP', first.id, { preferredValues });
    for (const component of set.children) component.findChild((node) => node.name === 'icon').componentPropertyReferences = { mainComponent: key };
    arrange(set, 4);
    return { set, glyphs, key };
  };

  const stack = async () => {
    const textSet = await setOn('Text', 'Text');
    const textKey = propertyKey(textSet, 'children');
    const set = await upsertSet(
      PAGE.name,
      PAGE.variants.map(({ direction, gap, variable: gapVariable }) => ({
        name: `direction=${direction}, gap=${gap}`,
        build: async (component) => {
          component.layoutMode = 'VERTICAL';
          component.primaryAxisSizingMode = 'AUTO';
          component.counterAxisSizingMode = 'AUTO';
          component.fills = [];
          let slot = component.findChild((node) => node.type === 'SLOT');
          if (!slot) slot = component.createSlot();
          for (const extra of component.children.filter((node) => node !== slot)) extra.remove();
          slot.name = 'children';
          slot.layoutMode = direction === 'vertical' ? 'VERTICAL' : 'HORIZONTAL';
          slot.primaryAxisSizingMode = 'AUTO';
          slot.counterAxisSizingMode = 'AUTO';
          slot.fills = [];
          if (gapVariable) bind(slot, ['itemSpacing'], gapVariable);
          else {
            slot.setBoundVariable('itemSpacing', null);
            slot.itemSpacing = 0;
          }
          clear(slot);
          for (const sample of ['First', 'Second', 'Third']) {
            const item = textSet.defaultVariant.createInstance();
            item.setProperties({ [textKey]: sample });
            slot.appendChild(item);
          }
        },
      })),
      page,
      `${PAGE.docs.summary} Put content in the children slot. Set align, justify and wrap on the slot’s auto layout. ${PAGE.docs.link}`,
    );
    arrangeRows(set);
    return set;
  };

  // Prototype: the component in use, as instances.
  const prototype = async (build) => {
    const frame = await docFrame(`Prototype / ${PAGE.name}`, 'PROTOTYPE', `${PAGE.name} in use`);
    const area = fillWidth(frame, column('Examples', 'space/6'));
    await build(area);
    return frame;
  };
  const wrapRow = (parent, name, gap) => {
    const row = figma.createAutoLayout('HORIZONTAL', { name });
    row.fills = [];
    row.layoutWrap = 'WRAP';
    bind(row, ['itemSpacing', 'counterAxisSpacing'], gap);
    fillWidth(parent, row);
    return row;
  };

  const frames = [];
  let componentNode = null;
  if (PAGE.kind === 'grid') {
    frames.push(await docs());
    const guide = await docFrame(`Layout / ${PAGE.name}`, 'IN FIGMA', 'Grid has no Figma component', 'Grid sizes its columns by its own width, which a Figma component cannot follow. Build a grid from a frame instead.');
    await section(guide, 'Columns', [
      `Apply a layout grid style to the frame: ${PAGE.gridStyles.join(', ')}. They hold the layout grid’s columns, gutter and margin for each size class.`,
      'For a count of your own, 1 to 12, add a column grid and leave its gutter bound to the size class’s gutter variable.',
    ]);
    await section(guide, 'Cells and gap', [
      'Give the frame grid auto layout with the number of columns, and put one cell in each place, in reading order.',
      `For gap ${PAGE.gaps.join(', ')}, bind the row gap to space/stack/<gap> and the column gap to space/inline/<gap>. Without a gap, bind both to layout/grid/gutter/<size class>, as the code does.`,
    ]);
    frames.push(guide);
    frames.push(await props());
  }
  if (PAGE.kind === 'text' || PAGE.kind === 'heading') {
    frames.push(await docs());
    componentNode = await textLike(PAGE.kind === 'text' ? 'variant' : 'size');
    frames.push(componentNode);
    frames.push(await props());
    const property = PAGE.kind === 'text' ? 'variant' : 'size';
    frames.push(
      await prototype(async (area) => {
        for (const component of componentNode.children) {
          const value = component.name.split('=')[1];
          const instance = component.createInstance();
          instance.setProperties({ [propertyKey(componentNode, 'children')]: `${property} ${value}` });
          area.appendChild(instance);
        }
      }),
    );
  }
  if (PAGE.kind === 'icon') {
    frames.push(await docs());
    const { set, glyphs, key } = await icon();
    componentNode = set;
    frames.push(set);
    frames.push(page.findOne((node) => node.type === 'SECTION' && node.name === 'Icons'));
    frames.push(await props());
    frames.push(
      await prototype(async (area) => {
        const row = wrapRow(area, 'Every icon', 'space/6');
        for (const glyph of glyphs) {
          const cell = column(glyph.name, 'space/2');
          cell.counterAxisAlignItems = 'CENTER';
          row.appendChild(cell);
          const instance = set.defaultVariant.createInstance();
          instance.setProperties({ [key]: glyph.defaultVariant.id });
          cell.appendChild(instance);
          cell.appendChild(await text(glyph.name.replace('Icons/', ''), 'caption', 'color/text/muted'));
        }
        const sizes = wrapRow(area, 'Sizes, outlined and filled', 'space/6');
        // An icon with a filled shape of its own, so the two can be told apart.
        const shown = glyphs[PAGE.icons.findIndex((entry) => entry.filled)];
        for (const size of set.children) {
          for (const filled of ['false', 'true']) {
            const instance = size.createInstance();
            instance.setProperties({ [key]: shown.defaultVariant.id });
            // A swapped icon takes its component's name, so find it as the exposed instance.
            instance.exposedInstances[0].setProperties({ filled });
            sizes.appendChild(instance);
          }
        }
      }),
    );
  }
  if (PAGE.kind === 'stack') {
    frames.push(await docs());
    componentNode = await stack();
    frames.push(componentNode);
    frames.push(await props());
    const heading = await setOn('Heading', 'Heading');
    const iconSet = await setOn('Icon', 'Icon');
    const textSet = await setOn('Text', 'Text');
    frames.push(
      await prototype(async (area) => {
        // A match card: a vertical stack holding a heading and a horizontal stack.
        const card = componentNode.children.find((node) => node.name === 'direction=vertical, gap=sm').createInstance();
        area.appendChild(card);
        const cardSlot = card.findAllWithCriteria({ types: ['SLOT'] })[0];
        clear(cardSlot);
        const title = heading.children.find((node) => node.name === 'size=md').createInstance();
        title.setProperties({ [propertyKey(heading, 'children')]: 'Pool A, court 2' });
        cardSlot.appendChild(title);
        const line = componentNode.children.find((node) => node.name === 'direction=horizontal, gap=xs').createInstance();
        cardSlot.appendChild(line);
        const lineSlot = line.findAllWithCriteria({ types: ['SLOT'] })[0];
        clear(lineSlot);
        lineSlot.counterAxisAlignItems = 'CENTER';
        const date = iconSet.defaultVariant.createInstance();
        const dateGlyph = await setOn('Icon', 'Icons/date');
        date.setProperties({ [propertyKey(iconSet, 'name')]: dateGlyph.defaultVariant.id });
        lineSlot.appendChild(date);
        const when = textSet.defaultVariant.createInstance();
        when.setProperties({ [propertyKey(textSet, 'children')]: 'Saturday, 9:00' });
        lineSlot.appendChild(when);
      }),
    );
  }

  // Lay the page out left to right: Docs, the component, Props, Prototype (0029).
  let x = 0;
  for (const node of frames) {
    node.x = x;
    node.y = 0;
    x += node.width + 120;
  }

  const definitions = componentNode ? componentNode.componentPropertyDefinitions : {};
  return {
    page: PAGE.name,
    created,
    updated,
    removed,
    component: componentNode ? { id: componentNode.id, variants: componentNode.children.length, properties: Object.fromEntries(Object.entries(definitions).map(([key, definition]) => [key.split('#')[0], definition.variantOptions ?? definition.type])) } : null,
    frames: frames.map((node) => ({ id: node.id, name: node.name })),
  };
}

// FNV-1a, to check inside Figma that the data arrived unchanged: the icon paths
// and docs text, where a typo would draw a wrong icon rather than fail. The code
// is not checked, because Figma reprints a script before it runs it.
export function checksum(text) {
  let hash = 0x811c9dc5;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(16).padStart(8, '0');
}

export function pageScript(page) {
  const run = inFigma.toString().replace(/^async function inFigma\(PAGE\)/, 'async function run(PAGE)');
  const data = JSON.stringify(page);
  // Where the data differs, the error names the part: a top-level key or an icon.
  const parts = Object.fromEntries(Object.entries(page).map(([key, value]) => [key, checksum(JSON.stringify(value))]));
  if (page.icons) parts.icons = Object.fromEntries(page.icons.map((entry) => [entry.name, checksum(JSON.stringify(entry))]));
  return [
    `// Generated by packages/core/figma/components.js from @squilp/core. Run it unchanged through the official Figma MCP (0072).`,
    `// It stops before changing anything if its data differs from what was generated.`,
    `const PAGE = ${data};`,
    `const CHECK = { all: '${checksum(data)}', parts: ${JSON.stringify(parts)} };`,
    run,
    checksum.toString(),
    "if (checksum(JSON.stringify(PAGE)) !== CHECK.all) {",
    "  const part = (key, value) => (typeof CHECK.parts[key] === 'string' ? checksum(JSON.stringify(value)) !== CHECK.parts[key] : false);",
    "  const changed = Object.keys(PAGE).filter((key) => key !== 'icons' && part(key, PAGE[key]));",
    "  if (PAGE.icons) for (const entry of PAGE.icons) if (checksum(JSON.stringify(entry)) !== CHECK.parts.icons[entry.name]) changed.push('icon ' + entry.name);",
    "  throw new Error('The data in this script changed after it was generated (' + (changed.join(', ') || 'its keys') + '): run packages/core/figma/dist/' + PAGE.name + '.js unchanged');",
    "}",
    'return await run(PAGE);',
    '',
  ].join('\n');
}

export async function loadInputs() {
  const dir = new URL('../metadata/components/', import.meta.url);
  const metadata = {};
  for (const file of ['grid', 'heading', 'icon', 'stack', 'text']) {
    const entry = JSON.parse(readFileSync(new URL(`${file}.json`, dir), 'utf8'));
    metadata[entry.name] = entry;
  }
  const lists = await import('../dist/index.js');
  return { metadata, icons: await buildIcons(), lists };
}

if (argv[1] === fileURLToPath(import.meta.url)) {
  const out = fileURLToPath(new URL('./dist/', import.meta.url));
  mkdirSync(out, { recursive: true });
  const all = pages(await loadInputs());
  for (const page of all) writeFileSync(join(out, `${page.name}.js`), pageScript(page));
  console.log(`Wrote figma/dist/ for ${all.map((page) => page.name).join(', ')}. Run them in that order.`);
}
