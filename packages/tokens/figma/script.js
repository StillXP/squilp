// Writes dist/figma/figma-script.js, the Plugin API script an agent runs
// unchanged through the official Figma MCP after the variables import (0046).
// It does what the import cannot:
// - hides the Primitives collection from publishing and offers primitives in no picker (0041);
// - creates or updates each text style and binds its five properties to the type scale (0044);
// - creates or updates the elevation effect styles and the column grid styles (0049).
import console from 'node:console';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { argv } from 'node:process';
import { fileURLToPath } from 'node:url';

/* global figma -- the Plugin API global, inside Figma */
// Runs inside Figma. STYLES, EFFECTS and GRIDS are replaced with text-styles.json,
// effect-styles.json and grid-styles.json.
async function inFigma(STYLES, EFFECTS, GRIDS) {
  const collections = await figma.variables.getLocalVariableCollectionsAsync();
  const named = (name) => {
    const found = collections.find((collection) => collection.name === name);
    if (!found) throw new Error(`No ${name} collection: run the variables import first`);
    return found;
  };
  const primitives = named('Primitives');
  const typography = named('Typography');
  const dimensions = named('Dimensions');

  primitives.hiddenFromPublishing = true;
  let unscoped = 0;
  for (const id of primitives.variableIds) {
    const variable = await figma.variables.getVariableByIdAsync(id);
    if (variable.scopes.length > 0) {
      variable.scopes = [];
      unscoped += 1;
    }
  }

  const variables = {};
  for (const id of typography.variableIds) {
    const variable = await figma.variables.getVariableByIdAsync(id);
    variables[variable.name] = variable;
  }
  const resolve = async (variable) => {
    let value = Object.values(variable.valuesByMode)[0];
    while (value && value.type === 'VARIABLE_ALIAS') {
      value = Object.values((await figma.variables.getVariableByIdAsync(value.id)).valuesByMode)[0];
    }
    return value;
  };
  // Figma names font styles, not weights.
  const fontStyle = { 100: 'Thin', 200: 'Extra Light', 300: 'Light', 400: 'Regular', 500: 'Medium', 600: 'Semi Bold', 700: 'Bold', 800: 'Extra Bold', 900: 'Black' };
  const available = await figma.listAvailableFontsAsync();
  const fontFor = (family, weight) => {
    const wanted = fontStyle[weight];
    const match = available.find((font) => font.fontName.family === family && font.fontName.style.replace(/\s/g, '') === wanted.replace(/\s/g, ''));
    if (!match) throw new Error(`${family} ${wanted} is not available in Figma`);
    return match.fontName;
  };

  const existing = new Map((await figma.getLocalTextStylesAsync()).map((style) => [style.name, style]));
  const created = [];
  const updated = [];
  const fields = { 'font-family': 'fontFamily', 'font-size': 'fontSize', 'font-weight': 'fontWeight', 'line-height': 'lineHeight', 'letter-spacing': 'letterSpacing' };
  for (const { name, description, bindings } of STYLES) {
    const bound = {};
    for (const [property, variableName] of Object.entries(bindings)) {
      if (!variables[variableName]) throw new Error(`${name}: no ${variableName} variable in Typography`);
      bound[property] = variables[variableName];
    }
    const fontName = fontFor(await resolve(bound['font-family']), await resolve(bound['font-weight']));
    await figma.loadFontAsync(fontName);
    const style = existing.get(name) ?? figma.createTextStyle();
    (existing.has(name) ? updated : created).push(name);
    style.name = name;
    style.description = description;
    style.fontName = fontName;
    style.fontSize = await resolve(bound['font-size']);
    style.lineHeight = { unit: 'PIXELS', value: await resolve(bound['line-height']) };
    style.letterSpacing = { unit: 'PIXELS', value: await resolve(bound['letter-spacing']) };
    for (const [property, field] of Object.entries(fields)) style.setBoundVariable(field, bound[property]);
  }

  const extra = [...existing.keys()].filter((name) => !STYLES.some((style) => style.name === name));

  // Elevation: one drop shadow per effect style (0049). Figma variables cannot hold shadows.
  const existingEffects = new Map((await figma.getLocalEffectStylesAsync()).map((style) => [style.name, style]));
  const effectsCreated = [];
  const effectsUpdated = [];
  for (const { name, description, shadow } of EFFECTS) {
    const style = existingEffects.get(name) ?? figma.createEffectStyle();
    (existingEffects.has(name) ? effectsUpdated : effectsCreated).push(name);
    style.name = name;
    style.description = description;
    style.effects = [
      {
        type: 'DROP_SHADOW',
        color: { r: shadow.r, g: shadow.g, b: shadow.b, a: shadow.a },
        offset: { x: shadow.x, y: shadow.y },
        radius: shadow.blur,
        spread: shadow.spread,
        visible: true,
        blendMode: 'NORMAL',
      },
    ];
  }
  const extraEffects = [...existingEffects.keys()].filter((name) => !EFFECTS.some((effect) => effect.name === name));

  // Column grids: count, gutter and margin bound to Dimensions (0049). The
  // column counts are offered in no picker, like primitives.
  const dimension = {};
  for (const id of dimensions.variableIds) {
    const variable = await figma.variables.getVariableByIdAsync(id);
    dimension[variable.name] = variable;
  }
  const existingGrids = new Map((await figma.getLocalGridStylesAsync()).map((style) => [style.name, style]));
  const gridsCreated = [];
  const gridsUpdated = [];
  const fieldFor = { columns: 'count', gutter: 'gutterSize', margin: 'offset' };
  for (const { name, description, bindings } of GRIDS) {
    const bound = {};
    for (const [part, variableName] of Object.entries(bindings)) {
      if (!dimension[variableName]) throw new Error(`${name}: no ${variableName} variable in Dimensions`);
      bound[part] = dimension[variableName];
    }
    if (bound.columns.scopes.length > 0) {
      bound.columns.scopes = [];
      unscoped += 1;
    }
    let grid = {
      pattern: 'COLUMNS',
      alignment: 'STRETCH',
      count: await resolve(bound.columns),
      gutterSize: await resolve(bound.gutter),
      offset: await resolve(bound.margin),
      visible: true,
      // Figma's own grid overlay color: a design aid, not a Squilp color.
      color: { r: 1, g: 0, b: 0, a: 0.1 },
    };
    for (const [part, field] of Object.entries(fieldFor)) grid = figma.variables.setBoundVariableForLayoutGrid(grid, field, bound[part]);
    const style = existingGrids.get(name) ?? figma.createGridStyle();
    (existingGrids.has(name) ? gridsUpdated : gridsCreated).push(name);
    style.name = name;
    style.description = description;
    style.layoutGrids = [grid];
  }
  const extraGrids = [...existingGrids.keys()].filter((name) => !GRIDS.some((grid) => grid.name === name));

  // What the styles hold now, read back from Figma, for snapshot.json (0051).
  const nameOf = async (alias) => (alias ? (await figma.variables.getVariableByIdAsync(alias.id)).name : null);
  const snapshot = { text: {}, effects: {}, grids: {} };
  for (const style of await figma.getLocalTextStylesAsync()) {
    const bound = {};
    for (const [property, field] of Object.entries(fields)) bound[property] = await nameOf(style.boundVariables?.[field]);
    snapshot.text[style.name] = bound;
  }
  for (const style of await figma.getLocalEffectStylesAsync()) {
    const [effect] = style.effects;
    snapshot.effects[style.name] = { r: effect.color.r, g: effect.color.g, b: effect.color.b, a: effect.color.a, x: effect.offset.x, y: effect.offset.y, blur: effect.radius, spread: effect.spread };
  }
  for (const style of await figma.getLocalGridStylesAsync()) {
    const bound = {};
    for (const [part, field] of Object.entries(fieldFor)) bound[part] = await nameOf(style.layoutGrids[0]?.boundVariables?.[field]);
    snapshot.grids[style.name] = bound;
  }
  for (const kind of Object.keys(snapshot)) snapshot[kind] = Object.fromEntries(Object.entries(snapshot[kind]).sort(([a], [b]) => a.localeCompare(b)));

  return {
    primitivesHidden: primitives.hiddenFromPublishing,
    unscoped,
    created,
    updated,
    notInTokens: extra,
    effects: { created: effectsCreated, updated: effectsUpdated, notInTokens: extraEffects },
    grids: { created: gridsCreated, updated: gridsUpdated, notInTokens: extraGrids },
    snapshot,
  };
}

export function figmaScript(styles, effects, grids) {
  const body = inFigma.toString().replace(/^async function inFigma\(STYLES, EFFECTS, GRIDS\) \{/, '').replace(/\}$/, '');
  const data = { STYLES: styles, EFFECTS: effects, GRIDS: grids };
  const consts = Object.entries(data).map(([name, value]) => `const ${name} = ${JSON.stringify(value)};`).join('\n');
  return `// Generated by packages/tokens/figma/script.js. Run unchanged through the official Figma MCP.\n${consts}\n${body.trim()}\n`;
}

if (argv[1] === fileURLToPath(import.meta.url)) {
  const out = fileURLToPath(new URL('../dist/figma/', import.meta.url));
  const styles = JSON.parse(readFileSync(join(out, 'text-styles.json'), 'utf8'));
  mkdirSync(out, { recursive: true });
  const effects = JSON.parse(readFileSync(join(out, 'effect-styles.json'), 'utf8'));
  const grids = JSON.parse(readFileSync(join(out, 'grid-styles.json'), 'utf8'));
  writeFileSync(join(out, 'figma-script.js'), figmaScript(styles, effects, grids));
  console.log(`Wrote dist/figma/figma-script.js for ${styles.length} text styles, ${effects.length} effect styles and ${grids.length} grid styles.`);
}
