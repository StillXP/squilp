// Turns the token sources into the files the Figma sync reads (0046):
// import.json, one DTCG document that Figma Console MCP imports as the
// Primitives, Color and Typography collections, and text-styles.json, the
// text styles the Figma script builds from the type scale.
import console from 'node:console';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { argv } from 'node:process';
import { fileURLToPath } from 'node:url';
import { colorModes } from '../modes.js';
import { styleProperties } from '../text.js';

const EXT = 'figma-console-mcp';
const isLeaf = (node) => node !== null && typeof node === 'object' && '$value' in node;
const children = (node) => Object.entries(node).filter(([key, value]) => !key.startsWith('$') && value && typeof value === 'object');
const withExt = (node, extra) => ({ ...node, $extensions: { ...node.$extensions, [EXT]: { ...node.$extensions?.[EXT], ...extra } } });

// Console MCP skips "$root". Its own format keeps a token that shares a group's
// name under "@" with leafRemap, so the variable keeps the group's path.
function remapRoot(node) {
  if (!node || typeof node !== 'object' || isLeaf(node)) return node;
  return Object.fromEntries(
    Object.entries(node).map(([key, value]) => {
      if (key === '$root') return ['@', withExt(value, { leafRemap: true })];
      return [key, key.startsWith('$') ? value : remapRoot(value)];
    }),
  );
}

function mapLeaves(node, fn, path = []) {
  if (isLeaf(node)) return fn(node, path);
  return Object.fromEntries(Object.entries(node).map(([key, value]) => [key, key.startsWith('$') ? value : mapLeaves(value, fn, [...path, key])]));
}

// Every token of a single-mode tree goes in the named mode.
const inMode = (tree, mode) => mapLeaves(tree, (leaf) => withExt(leaf, { primaryMode: mode }));

// The first mode is the token's $value; the others go in $extensions, which is
// how Console MCP writes multi-mode files.
function mergeModes(trees) {
  const [[primary, first], ...rest] = trees;
  return mapLeaves(first, (leaf, path) => {
    const modes = {};
    for (const [mode, tree] of rest) {
      const other = path.reduce((node, key) => node?.[key], tree);
      if (!isLeaf(other)) throw new Error(`${path.join('.')} is missing in the ${mode} mode`);
      modes[mode] = other.$value;
    }
    return withExt(leaf, { primaryMode: primary, modes });
  });
}

// Figma takes one family name, so a family list keeps its first entry.
const firstFamily = (tree) =>
  mapLeaves(tree, (leaf) => (Array.isArray(leaf.$value) ? { ...leaf, $value: leaf.$value[0] } : leaf));

// Figma reports references qualified by collection ({primitives.color.x}), and
// the dry run treats a bare {color.x} as a change. Every reference names the
// collection that owns its target.
function qualify(doc) {
  const owner = new Map();
  for (const [set, tree] of Object.entries(doc)) {
    mapLeaves(tree, (leaf, path) => owner.set(path.filter((key) => key !== '@').join('.'), set.toLowerCase().replace(/[^a-z0-9]+/g, '-')));
  }
  const fix = (value) =>
    typeof value === 'string' ? value.replace(/\{([^}]+)\}/g, (match, ref) => (owner.has(ref) ? `{${owner.get(ref)}.${ref}}` : match)) : value;
  return Object.fromEntries(
    Object.entries(doc).map(([set, tree]) => [
      set,
      mapLeaves(tree, (leaf) => {
        const modes = leaf.$extensions?.[EXT]?.modes;
        const fixed = { ...leaf, $value: fix(leaf.$value) };
        return modes ? withExt(fixed, { modes: Object.fromEntries(Object.entries(modes).map(([mode, value]) => [mode, fix(value)])) }) : fixed;
      }),
    ]),
  );
}

// Which Figma pickers offer each variable. Primitives get no scopes from the
// Figma script instead, because the import reads [] as "every scope".
const scopeRules = [
  [['Color', 'color', 'background'], ['FRAME_FILL', 'SHAPE_FILL']],
  [['Color', 'color', 'text'], ['TEXT_FILL']],
  [['Color', 'color', 'border'], ['STROKE_COLOR']],
  [['Typography', 'font', 'size'], ['FONT_SIZE']],
  [['Typography', 'font', 'weight'], ['FONT_WEIGHT']],
  [['Typography', 'line-height'], ['LINE_HEIGHT']],
  [['Typography', 'letter-spacing'], ['LETTER_SPACING']],
  [['Typography', 'text', 'family'], ['FONT_FAMILY']],
];
function scoped(set, tree) {
  return mapLeaves(tree, (leaf, path) => {
    const rule = scopeRules.find(([prefix]) => prefix.every((part, index) => [set, ...path][index] === part));
    if (!rule) throw new Error(`${set} ${path.join('.')} has no Figma scope`);
    return withExt(leaf, { scopes: rule[1] });
  });
}

// "high-contrast" becomes the Figma mode "High contrast".
const modeName = (mode) => mode[0].toUpperCase() + mode.slice(1).replaceAll('-', ' ');

// A text style group becomes a style named like "body/sm", with the variable
// each property binds to.
function textStyles(groups, path = []) {
  return children(groups).flatMap(([key, group]) => {
    if (!styleProperties.every((property) => isLeaf(group[property]))) return textStyles(group, [...path, key]);
    const bindings = Object.fromEntries(
      styleProperties.map((property) => {
        const target = String(group[property].$value).match(/^\{(.+)\}$/)?.[1];
        if (!target) throw new Error(`${[...path, key, property].join('.')} must point at the type scale`);
        return [property, target.replaceAll('.', '/')];
      }),
    );
    return [{ name: [...path, key].join('/'), description: group.$description ?? '', bindings }];
  });
}

export function figmaImport(src) {
  const read = (file) => JSON.parse(readFileSync(join(src, file), 'utf8'));
  const font = read('font.tokens.json');
  const { family, ...styleGroups } = read('text.tokens.json').text;

  // Only the families the text styles use reach Figma, as primitives (0041).
  const used = children(family).map(([, token]) => String(token.$value).match(/^\{font\.family\.(.+)\}$/)?.[1]);
  const families = Object.fromEntries(used.map((name) => [name, font.font.family[name]]));

  const doc = qualify({
    Primitives: inMode(firstFamily(remapRoot({ ...read('color.tokens.json'), font: { family: { $type: 'fontFamily', ...families } } })), 'Value'),
    Color: mergeModes(colorModes.map((mode) => [modeName(mode), remapRoot(read(`color-mode/${mode}.tokens.json`))])),
    Typography: inMode(
      {
        font: { size: font.font.size, weight: font.font.weight },
        'line-height': font['line-height'],
        'letter-spacing': font['letter-spacing'],
        text: { family },
      },
      'Value',
    ),
  });
  doc.Color = scoped('Color', doc.Color);
  doc.Typography = scoped('Typography', doc.Typography);
  return { doc, styles: textStyles(styleGroups) };
}

if (argv[1] === fileURLToPath(import.meta.url)) {
  const here = fileURLToPath(new URL('..', import.meta.url));
  const out = join(here, 'dist', 'figma');
  const { doc, styles } = figmaImport(join(here, 'src'));
  mkdirSync(out, { recursive: true });
  writeFileSync(join(out, 'import.json'), `${JSON.stringify(doc, null, 2)}\n`);
  writeFileSync(join(out, 'text-styles.json'), `${JSON.stringify(styles, null, 2)}\n`);
  console.log(`Wrote dist/figma/import.json and ${styles.length} text styles.`);
}
