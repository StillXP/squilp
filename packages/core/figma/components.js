// Writes figma/dist/<Script>.js, one Plugin API script per component page of
// the Figma library, which an agent runs unchanged through the official Figma
// MCP (decision records 0046, 0072 and 0073). Each script builds or updates its
// page from the component metadata, the icon map and the value lists in
// @squilp/core, and binds every value to the variables and text styles the
// token sync made. Run them in this order: Grid, Text, Heading, Icons, Icon,
// Stack. Icons builds the glyph sets Icon swaps between, and Stack's sample
// content uses Text, Heading and Icon.
import console from 'node:console';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { argv } from 'node:process';
import { fileURLToPath } from 'node:url';
import { buildIcons } from '../icons/build.js';

const DOCS = 'https://squilp.vercel.app/components/';

// How each code prop reaches Figma, for the Props table (0029, 0073). property
// names the Figma component property, whose type and default the script reads
// from the component set; a row without one gives figmaType itself. status is
// Aligned, Differs or Code only. The test checks these against the metadata, so
// a new prop needs a row here.
export const figmaProps = {
  Text: {
    children: { figma: 'children', property: 'children', status: 'Aligned', notes: 'Same name. Figma holds text only; code can also nest a Text.' },
    variant: { figma: 'variant', property: 'variant', status: 'Aligned', notes: 'Same names, values and default.' },
    color: { figma: '(fill variable)', figmaType: 'Fill of the children layer', status: 'Differs', notes: 'Not a property: set the fill of the children layer to color/text/<role>.' },
    as: { figma: '(none)', figmaType: 'Not modelled', status: 'Code only', notes: 'Web only: whether the text is a paragraph or a span changes nothing you can see.' },
  },
  Heading: {
    children: { figma: 'children', property: 'children', status: 'Aligned', notes: 'Same name. Figma holds text only.' },
    level: { figma: '(none)', figmaType: 'Not modelled', status: 'Code only', notes: 'The level sets the page outline, not the look. Note it in the handoff.' },
    size: { figma: 'size', property: 'size', status: 'Differs', notes: 'Code takes the size from level when size is left out: 1 xl, 2 lg, 3 md, 4 sm, 5 and 6 xs. Figma has no level, so pick that size.' },
  },
  Icon: {
    name: { figma: 'name', property: 'name', status: 'Differs', notes: 'Code takes an icon name; Figma swaps in the Icons/<name> component.' },
    size: { figma: 'size', property: 'size', status: 'Aligned', notes: 'Same names, values and default.' },
    filled: { figma: 'filled', figmaType: 'VARIANT: false, true · false, on the nested icon', status: 'Differs', notes: 'Same values. It sits on the nested Icons/<name> instance, under the icon in the properties panel.' },
    color: { figma: '(fill variable)', figmaType: 'Fill of the glyph layer', status: 'Differs', notes: 'Not a property: set the fill of the glyph layer to color/text/<role>. Figma has no current: match the text beside it.' },
    label: { figma: '(none)', figmaType: 'Not modelled', status: 'Code only', notes: 'Screen reader text, nothing visual. Note the label in the handoff when the icon carries meaning.' },
  },
  Stack: {
    children: { figma: 'children', property: 'children', status: 'Aligned', notes: 'A slot: put any instances in it.' },
    direction: { figma: 'direction', property: 'direction', status: 'Aligned', notes: 'Same names, values and default.' },
    gap: { figma: 'gap', property: 'gap', status: 'Differs', notes: 'Figma adds none for no gap, which code expresses by leaving gap out.' },
    align: { figma: '(slot auto layout)', figmaType: 'Alignment of the children slot', status: 'Differs', notes: 'Not a property, to keep the set at 11 variants: it resets when direction or gap changes. Code’s default is stretch: set the children to fill.' },
    justify: { figma: '(slot auto layout)', figmaType: 'Alignment of the children slot', status: 'Differs', notes: 'Not a property, for the same reason. between is Figma’s space between.' },
    wrap: { figma: '(slot auto layout)', figmaType: 'Wrap setting of the children slot', status: 'Differs', notes: 'Not a property, for the same reason.' },
  },
  Grid: {
    children: { figma: '(frame children)', figmaType: 'A frame’s children', status: 'Aligned', notes: 'Put one cell in each place, in reading order.' },
    columns: { figma: '(layout grid style)', figmaType: 'Layout grid style', status: 'Differs', notes: 'No component: Figma cannot follow a frame’s own width. Use layout/compact, layout/medium or layout/expanded, or a custom grid for a count of your own.' },
    gap: { figma: '(auto layout gap)', figmaType: 'Row and column gap', status: 'Differs', notes: 'Bind the row gap to space/stack/<gap> and the column gap to space/inline/<gap>. Without a gap, use the layout grid’s gutter variable.' },
  },
};

const textStyleFor = (variant) => variant.replace('-', '/');
const headingStyleFor = (size) => (size === 'display' ? 'display' : `heading/${size}`);

// A code prop's type and default, as the Props table shows them.
export function codeType(prop) {
  let type = prop.type;
  if (prop.values && prop.values.length <= 6) type = prop.values.map((value) => (typeof value === 'string' ? `'${value}'` : value)).join(' | ');
  else if (prop.values) type = `${prop.type}, one of ${prop.values.length}`;
  const fallback = 'default' in prop ? (typeof prop.default === 'string' ? `'${prop.default}'` : String(prop.default)) : prop.required ? 'required' : 'none';
  return `${type} · ${fallback}`;
}

function propRows(name, props) {
  return props.map((prop) => {
    const row = figmaProps[name][prop.name];
    if (!row) throw new Error(`${name}: no Figma row for the ${prop.name} prop`);
    return { prop: prop.name, codeType: codeType(prop), ...row };
  });
}

function docsFor(metadata, version) {
  const { platforms, accessibility } = metadata;
  const imports = [];
  if (platforms.web.supported) imports.push(`import { ${metadata.code} } from '@squilp/react';`);
  if (platforms.ios.supported || platforms.android.supported) imports.push(`import { ${metadata.code} } from '@squilp/react-native';`);
  return {
    overline: ['COMPONENT', metadata.category.toUpperCase(), `v${version}`, metadata.status.toUpperCase()].join(' · '),
    summary: metadata.summary,
    status: 'Built from the code by packages/core/figma: never edit it by hand.',
    link: `${DOCS}${metadata.name.toLowerCase()}/`,
    when: metadata.usage.when,
    whenNot: metadata.usage.whenNot.map(({ situation, instead }) => `${situation} Use ${instead}.`),
    accessibility: [accessibility.role, ...accessibility.keyboard.map(({ keys, action }) => `${keys}: ${action}`), ...accessibility.announced.map((said) => `Announced: ${said[0].toLowerCase()}${said.slice(1)}`)],
    imports,
  };
}

// The data each page script runs on. lists are the value lists from the built
// @squilp/core; metadata maps component names to their metadata files. name is
// the script's name, page the Figma page it builds on.
export function pages({ metadata, icons, lists, version }) {
  const prop = (name, propName) => metadata[name].api.props.find((p) => p.name === propName);
  const base = (name) => ({ name, page: name, version, source: `metadata/components/${name.toLowerCase()}.json`, docs: docsFor(metadata[name], version), props: propRows(name, metadata[name].api.props) });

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
      name: 'Icons',
      page: 'Icon',
      kind: 'icons',
      // filled is left out where it is the outlined path, to keep the script short.
      icons: icons.map(({ name, symbol, description, path, filled }) => ({ name, symbol, description, path, ...(filled === path ? {} : { filled }) })),
    },
    {
      ...base('Icon'),
      kind: 'icon',
      sizes: [iconSize.default, ...iconSize.values.filter((v) => v !== iconSize.default)],
      glyphs: icons.map((icon) => icon.name),
      // An icon with a filled shape of its own, so the sizes row shows the two apart.
      shown: icons.find((icon) => icon.filled !== icon.path).name,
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
// Runs inside Figma. PAGE is replaced with one entry of pages(). Code between
// "// #kinds a,b" and "// #end" goes only into the scripts of those kinds, so
// each script stays under the Figma MCP's 50,000 characters.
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
  let page = figma.root.children.find((candidate) => candidate.name === PAGE.page);
  if (!page) {
    page = figma.createPage();
    page.name = PAGE.page;
    created.push(`page ${PAGE.page}`);
  }
  const siblings = figma.root.children.filter((candidate) => candidate !== page);
  let at = siblings.indexOf(divider) + 1;
  while (at < siblings.length && siblings[at].name.localeCompare(PAGE.page) < 0) at += 1;
  figma.root.insertChild(at, page);
  await figma.setCurrentPageAsync(page);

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

  // #kinds icons
  // The icons themselves, one set each, outlined and filled, for Icon's name swap.
  if (PAGE.kind === 'icons') {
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
            const spot = { x: drawn.x, y: drawn.y };
            let glyph = component.findChild((node) => node.type === 'VECTOR' && node.name === 'glyph');
            if (glyph) {
              await glyph.setVectorNetworkAsync(drawn.vectorNetwork);
            } else {
              glyph = drawn;
              component.appendChild(glyph);
              glyph.name = 'glyph';
              glyph.fills = [paint('color/text/default')];
            }
            glyph.x = spot.x;
            glyph.y = spot.y;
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
    return { page: PAGE.page, created, updated, removed, section: { id: library.id, sets: glyphs.length } };
  }
  // #end

  // #kinds grid,text,heading,icon,stack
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
  const corners = (node, name) => bind(node, ['topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius'], name);
  const pad = (node, vertical, horizontal = vertical) => {
    bind(node, ['paddingTop', 'paddingBottom'], vertical);
    bind(node, ['paddingLeft', 'paddingRight'], horizontal);
  };
  // A stroke on some sides only: sides maps Top, Right, Bottom and Left to a width variable or null.
  const sideStroke = (node, color, sides) => {
    node.strokes = [paint(color)];
    node.strokeAlign = 'INSIDE';
    for (const side of ['Top', 'Right', 'Bottom', 'Left']) {
      if (sides[side]) bind(node, [`stroke${side}Weight`], sides[side]);
      else node[`stroke${side}Weight`] = 0;
    }
  };

  // A documentation frame, as on Lock In's pages: a white card with a border,
  // an accent overline, a title and an introduction, then sections.
  const docFrame = async (name, overline, title, intro, width = 1200) => {
    for (const old of page.children.filter((node) => node.name === name)) {
      old.remove();
      removed.push(name);
    }
    const frame = figma.createAutoLayout('VERTICAL', { name });
    frame.counterAxisSizingMode = 'FIXED';
    frame.resize(width, frame.height);
    frame.fills = [paint('color/background/raised')];
    frame.strokes = [paint('color/border/default')];
    bind(frame, ['strokeWeight'], 'border/width/thin');
    corners(frame, 'radius/container');
    pad(frame, 'space/12');
    bind(frame, ['itemSpacing'], 'space/8');
    const header = fillWidth(frame, column('Header', 'space/4'));
    await paragraph(header, overline, 'overline', 'color/text/accent', 'Overline');
    await paragraph(header, title, 'heading/xl', 'color/text/default', 'Title');
    if (intro) await paragraph(header, intro, 'body/lg', 'color/text/muted', 'Intro');
    page.appendChild(frame);
    created.push(name);
    return frame;
  };
  const bullets = async (parent, lines, style = 'body/sm') => {
    for (const line of lines) await paragraph(parent, `• ${line}`, style, 'color/text/default');
  };
  // A tinted card with a colored top edge: When to use, When not to use, Accessibility.
  const card = async (parent, title, lines, background, edge) => {
    const box = column(title, 'space/3');
    parent.appendChild(box);
    box.layoutSizingHorizontal = 'FILL';
    box.layoutSizingVertical = 'FILL';
    box.fills = [paint(background)];
    sideStroke(box, edge, { Top: 'border/width/thick' });
    corners(box, 'radius/container');
    pad(box, 'space/6');
    await paragraph(box, title, 'heading/sm', 'color/text/default', 'Title');
    await bullets(box, lines);
    return box;
  };
  const section = async (frame, title, lines) => {
    const group = fillWidth(frame, column(title, 'space/3'));
    await paragraph(group, title, 'heading/sm', 'color/text/default', 'Title');
    await bullets(group, lines, 'body/md');
    return group;
  };

  const docs = async () => {
    const frame = await docFrame(`Docs / ${PAGE.name}`, PAGE.docs.overline, PAGE.name, PAGE.docs.summary);
    const header = frame.findChild((node) => node.name === 'Header');
    await paragraph(header, `${PAGE.docs.status} Docs: ${PAGE.docs.link}`, 'label/md', 'color/text/muted', 'Status');
    const cards = figma.createAutoLayout('HORIZONTAL', { name: 'Guidance' });
    cards.fills = [];
    bind(cards, ['itemSpacing'], 'space/6');
    fillWidth(frame, cards);
    await card(cards, 'When to use', PAGE.docs.when, 'color/background/success-subtle', 'color/background/success');
    await card(cards, 'When not to use', PAGE.docs.whenNot, 'color/background/danger-subtle', 'color/border/danger');
    await card(cards, 'Accessibility', PAGE.docs.accessibility, 'color/background/info-subtle', 'color/background/info');
    const code = fillWidth(frame, column('Import', 'space/2'));
    code.fills = [paint('color/background/subtle')];
    corners(code, 'radius/control');
    pad(code, 'space/4', 'space/6');
    await paragraph(code, PAGE.docs.imports.join('\n'), 'code', 'color/text/default', 'Code');
    return frame;
  };

  // A Figma property's type and default, read from the component set.
  const figmaType = async (set, row) => {
    if (!row.property) return row.figmaType;
    const key = propertyKey(set, row.property);
    if (!key) throw new Error(`No ${row.property} property on ${set.name}`);
    const definition = set.componentPropertyDefinitions[key];
    if (definition.type === 'VARIANT') return `VARIANT: ${definition.variantOptions.join(', ')} · ${definition.defaultValue}`;
    if (definition.type === 'TEXT') return `TEXT · "${definition.defaultValue}"`;
    if (definition.type === 'INSTANCE_SWAP') {
      const main = await figma.getNodeByIdAsync(definition.defaultValue);
      return `INSTANCE_SWAP · ${main && main.parent.type === 'COMPONENT_SET' ? main.parent.name : main ? main.name : 'none'}`;
    }
    return definition.type;
  };

  // Props: Lock In's table. Each code prop next to its Figma property, both
  // types and defaults, a status, and a summary of where they differ.
  const props = async (set) => {
    const frame = await docFrame(`Props / ${PAGE.name}`, `PROPS · FIGMA ↔ CODE · ${PAGE.name.toUpperCase()} · v${PAGE.version}`, 'Props', `Built from ${PAGE.source} and the component set: names and values match unless a row says otherwise.`);
    const groups = ['Differs', 'Code only', 'Figma only'].map((status) => [status, PAGE.props.filter((row) => row.status === status).map((row) => row.prop)]).filter(([, names]) => names.length);
    const summary = fillWidth(frame, column('Where Figma and code differ', 'space/3'));
    summary.fills = [paint('color/background/warning-subtle')];
    corners(summary, 'radius/container');
    pad(summary, 'space/6');
    await paragraph(summary, 'Where Figma and code differ', 'heading/sm', 'color/text/default', 'Title');
    await bullets(summary, groups.length ? groups.map(([status, names]) => `${status} (${names.length}): ${names.join(', ')}.`) : ['Nothing: every prop matches.']);

    const table = fillWidth(frame, figma.createAutoLayout('VERTICAL', { name: 'Table' }));
    table.fills = [];
    table.strokes = [paint('color/border/default')];
    bind(table, ['strokeWeight'], 'border/width/thin');
    table.strokeAlign = 'INSIDE';
    corners(table, 'radius/container');
    table.clipsContent = true;
    const widths = [120, 140, 200, 210, 90, 232];
    const tint = { Differs: 'color/background/warning-subtle', 'Code only': 'color/background/info-subtle', 'Figma only': 'color/background/info-subtle' };
    const row = async (cells, name, background, last) => {
      const line = figma.createAutoLayout('HORIZONTAL', { name });
      fillWidth(table, line);
      line.fills = background ? [paint(background)] : [];
      pad(line, 'space/3', 'space/4');
      bind(line, ['itemSpacing'], 'space/4');
      if (!last) sideStroke(line, 'color/border/default', { Bottom: 'border/width/thin' });
      for (const [index, cell] of cells.entries()) {
        const style = name === 'Head' ? 'label/md' : index < 2 ? 'code' : 'body/sm';
        const node = await text(cell, style, 'color/text/default');
        line.appendChild(node);
        node.resize(widths[index], node.height);
        node.textAutoResize = 'HEIGHT';
      }
    };
    await row(['Code prop', 'Figma property', 'Code type · default', 'Figma type · default', 'Status', 'Notes'], 'Head', 'color/background/subtle');
    for (const [index, entry] of PAGE.props.entries()) {
      await row([entry.prop, entry.figma, entry.codeType, await figmaType(set, entry), entry.status, entry.notes], entry.prop, tint[entry.status], index === PAGE.props.length - 1);
    }
    await paragraph(frame, 'Row colors: yellow = differs, blue = exists on one side only. The Status column says the same in words.', 'caption', 'color/text/muted', 'Legend');
    return frame;
  };

  // Prototype: the component in use, as instances.
  const prototype = async (build) => {
    const frame = await docFrame(`Prototype / ${PAGE.name}`, 'PROTOTYPE', `${PAGE.name} in use`);
    const area = fillWidth(frame, column('Examples', 'space/6'));
    await build(area);
    return frame;
  };
  // #end

  // #kinds text,heading,icon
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
  // #end

  // #kinds stack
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
  // #end

  // Docs over the component, the Prototype under it, and Props to the right,
  // as on Lock In's pages (0073).
  let componentNode = null;
  const column1 = [];
  let propsFrame = null;

  // #kinds grid
  if (PAGE.kind === 'grid') {
    column1.push(await docs());
    const guide = await docFrame(`Layout / ${PAGE.name}`, 'IN FIGMA', 'Grid has no Figma component', 'Grid sizes its columns by its own width, which a Figma component cannot follow. Build a grid from a frame instead.');
    await section(guide, 'Columns', [
      `Apply a layout grid style to the frame: ${PAGE.gridStyles.join(', ')}. They hold the layout grid’s columns, gutter and margin for each size class.`,
      'For a count of your own, 1 to 12, add a column grid and leave its gutter bound to the size class’s gutter variable.',
    ]);
    await section(guide, 'Cells and gap', [
      'Give the frame grid auto layout with the number of columns, and put one cell in each place, in reading order.',
      `For gap ${PAGE.gaps.join(', ')}, bind the row gap to space/stack/<gap> and the column gap to space/inline/<gap>. Without a gap, bind both to layout/grid/gutter/<size class>, as the code does.`,
    ]);
    column1.push(guide);
    propsFrame = await props(null);
  }
  // #end

  // #kinds text,heading
  // Text and Heading: one variant per text style, with a children text property.
  if (PAGE.kind === 'text' || PAGE.kind === 'heading') {
    const property = PAGE.kind === 'text' ? 'variant' : 'size';
    column1.push(await docs());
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
    componentNode = set;
    column1.push(set);
    propsFrame = await props(set);
    column1.push(
      await prototype(async (area) => {
        for (const component of set.children) {
          const instance = component.createInstance();
          instance.setProperties({ [key]: `${property} ${component.name.split('=')[1]}` });
          area.appendChild(instance);
        }
      }),
    );
  }
  // #end

  // #kinds icon
  // Icon: a wrapper per size around a nested Icons/<name> instance, swapped by name.
  if (PAGE.kind === 'icon') {
    column1.push(await docs());
    const library = page.findOne((node) => node.type === 'SECTION' && node.name === 'Icons');
    if (!library) throw new Error('No Icons section on the Icon page: run Icons.js first');
    const glyphs = PAGE.glyphs.map((name) => {
      const glyph = library.findChild((node) => node.type === 'COMPONENT_SET' && node.name === `Icons/${name}`);
      if (!glyph) throw new Error(`No Icons/${name} set: run Icons.js first`);
      return glyph;
    });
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
    componentNode = set;
    column1.push(set, library);
    propsFrame = await props(set);
    column1.push(
      await prototype(async (area) => {
        const wrapRow = (name) => {
          const row = figma.createAutoLayout('HORIZONTAL', { name });
          row.fills = [];
          row.layoutWrap = 'WRAP';
          bind(row, ['itemSpacing', 'counterAxisSpacing'], 'space/6');
          fillWidth(area, row);
          return row;
        };
        const row = wrapRow('Every icon');
        for (const glyph of glyphs) {
          const cell = column(glyph.name, 'space/2');
          cell.counterAxisAlignItems = 'CENTER';
          row.appendChild(cell);
          const instance = set.defaultVariant.createInstance();
          instance.setProperties({ [key]: glyph.defaultVariant.id });
          cell.appendChild(instance);
          cell.appendChild(await text(glyph.name.replace('Icons/', ''), 'caption', 'color/text/muted'));
        }
        const sizes = wrapRow('Sizes, outlined and filled');
        const shown = glyphs[PAGE.glyphs.indexOf(PAGE.shown)];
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
  // #end

  // #kinds stack
  // Stack: a children slot laid out in each direction and gap.
  if (PAGE.kind === 'stack') {
    column1.push(await docs());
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
    componentNode = set;
    column1.push(set);
    propsFrame = await props(set);
    const heading = await setOn('Heading', 'Heading');
    const iconSet = await setOn('Icon', 'Icon');
    column1.push(
      await prototype(async (area) => {
        // A match card: a vertical stack holding a heading and a horizontal stack.
        const matchCard = set.children.find((node) => node.name === 'direction=vertical, gap=sm').createInstance();
        area.appendChild(matchCard);
        const cardSlot = matchCard.findAllWithCriteria({ types: ['SLOT'] })[0];
        clear(cardSlot);
        const title = heading.children.find((node) => node.name === 'size=md').createInstance();
        title.setProperties({ [propertyKey(heading, 'children')]: 'Pool A, court 2' });
        cardSlot.appendChild(title);
        const line = set.children.find((node) => node.name === 'direction=horizontal, gap=xs').createInstance();
        cardSlot.appendChild(line);
        const lineSlot = line.findAllWithCriteria({ types: ['SLOT'] })[0];
        clear(lineSlot);
        lineSlot.counterAxisAlignItems = 'CENTER';
        const date = iconSet.defaultVariant.createInstance();
        const dateGlyph = await setOn('Icon', 'Icons/date');
        date.setProperties({ [propertyKey(iconSet, 'name')]: dateGlyph.defaultVariant.id });
        lineSlot.appendChild(date);
        const when = textSet.defaultVariant.createInstance();
        when.setProperties({ [textKey]: 'Saturday, 9:00' });
        lineSlot.appendChild(when);
      }),
    );
  }
  // #end

  // #kinds grid,text,heading,icon,stack
  let y = 0;
  for (const node of column1) {
    node.x = 0;
    node.y = y;
    y += node.height + 80;
  }
  propsFrame.x = Math.max(...column1.map((node) => node.width)) + 120;
  propsFrame.y = 0;

  const definitions = componentNode ? componentNode.componentPropertyDefinitions : {};
  return {
    page: PAGE.page,
    created,
    updated,
    removed,
    component: componentNode ? { id: componentNode.id, variants: componentNode.children.length, properties: Object.fromEntries(Object.entries(definitions).map(([key, definition]) => [key.split('#')[0], definition.variantOptions ?? definition.type])) } : null,
    frames: [...column1, propsFrame].map((node) => ({ id: node.id, name: node.name })),
  };
  // #end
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

// inFigma's code for one kind of page: the lines between "// #kinds" markers
// that list other kinds are left out, and so are the markers.
export function codeFor(kind) {
  const lines = inFigma.toString().replace(/^async function inFigma\(PAGE\)/, 'async function run(PAGE)').split(/\r?\n/);
  const kept = [];
  let keep = true;
  for (const line of lines) {
    const start = line.match(/^\s*\/\/ #kinds (.+)$/);
    if (start) keep = start[1].split(',').includes(kind);
    else if (/^\s*\/\/ #end$/.test(line)) keep = true;
    else if (keep) kept.push(line);
  }
  return kept.join('\n');
}

export function pageScript(page) {
  const data = JSON.stringify(page);
  // Where the data differs, the error names the part: a top-level key or an icon.
  const parts = Object.fromEntries(Object.entries(page).map(([key, value]) => [key, checksum(JSON.stringify(value))]));
  if (page.icons) parts.icons = Object.fromEntries(page.icons.map((entry) => [entry.name, checksum(JSON.stringify(entry))]));
  return [
    `// Generated by packages/core/figma/components.js from @squilp/core. Run it unchanged through the official Figma MCP (0072).`,
    `// It stops before changing anything if its data differs from what was generated.`,
    `const PAGE = ${data};`,
    `const CHECK = { all: '${checksum(data)}', parts: ${JSON.stringify(parts)} };`,
    codeFor(page.kind),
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
  // The Figma library and the packages share one version (0021).
  const { version } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
  return { metadata, icons: await buildIcons(), lists, version };
}

if (argv[1] === fileURLToPath(import.meta.url)) {
  const out = fileURLToPath(new URL('./dist/', import.meta.url));
  mkdirSync(out, { recursive: true });
  const all = pages(await loadInputs());
  for (const page of all) writeFileSync(join(out, `${page.name}.js`), pageScript(page));
  console.log(`Wrote figma/dist/ for ${all.map((page) => page.name).join(', ')}. Run them in that order.`);
}
