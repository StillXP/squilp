import { existsSync, globSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { argv } from 'node:process';
import { fileURLToPath } from 'node:url';
import StyleDictionary from 'style-dictionary';
import { tokenCatalog } from './catalog.js';
import { textStylesModule } from './tailwind-format.js';
import { checkContrast } from './contrast.js';
import { checkModes, colorModes } from './modes.js';
import { tokensIn } from './names.js';
import { checkOverrides } from './overrides.js';
import { cssConfig, isBuilt, nativeConfig, tailwindConfig } from './style-dictionary.config.js';
import { styleProperties } from './text.js';

const posix = (path) => path.replaceAll('\\', '/');
const readJson = (path) => JSON.parse(readFileSync(path, 'utf8'));

function merge(into, from) {
  for (const [key, value] of Object.entries(from)) {
    const both = into[key] && typeof into[key] === 'object' && value && typeof value === 'object';
    into[key] = both ? merge({ ...into[key] }, value) : value;
  }
  return into;
}

async function load(config, files) {
  const dictionary = new StyleDictionary({ ...config, ...files }, { init: false });
  await dictionary.init();
  return dictionary;
}

async function format(config, files) {
  const dictionary = await load(config, files);
  const [platform] = Object.keys(config.platforms);
  const [{ output }] = await dictionary.formatPlatform(platform);
  return output.trim();
}

// color.background.accent.hover becomes backgroundAccentHover.
function nativeName({ path }) {
  const words = path.slice(1).filter((part) => part !== '$root').flatMap((part) => part.split('-'));
  return words.map((word, index) => (index === 0 ? word : word[0].toUpperCase() + word.slice(1))).join('');
}

// A text style group becomes one React Native style object: font-size becomes fontSize.
// The line-height and letter-spacing scales become lineHeight and letterSpacing.
const camel = (name) => name.replace(/-(\w)/g, (_, letter) => letter.toUpperCase());
function nativeStyles(group, depth = 0) {
  if (group === null || typeof group !== 'object' || Array.isArray(group)) return group;
  const keys = Object.keys(group);
  if (keys.length > 0 && keys.every((key) => styleProperties.includes(key))) {
    return Object.fromEntries(styleProperties.map((key) => [camel(key), group[key]]));
  }
  return Object.fromEntries(keys.map((key) => [depth === 0 ? camel(key) : key, nativeStyles(group[key], depth + 1)]));
}

// Shared values are the web values. A platform file holds the values that differ
// on iOS or Android, and a color mode file holds every semantic color. The contrast
// pairs sit beside the source folder.
export async function buildTokens(src, dist) {
  const at = (...parts) => posix(join(src, ...parts));
  const shared = globSync('**/*.tokens.json', { cwd: src })
    .map(posix)
    .filter((file) => !/^(platform|color-mode)\//.test(file))
    .sort()
    .map((file) => at(file));
  const sharedTokens = shared.map(readJson).reduce(merge, {});

  const modeFiles = Object.fromEntries(
    globSync('color-mode/*.tokens.json', { cwd: src }).map((file) => [basename(file, '.tokens.json'), at(file)]),
  );
  const hasModes = Object.keys(modeFiles).length > 0;
  if (hasModes) {
    const modes = Object.fromEntries(Object.entries(modeFiles).map(([mode, file]) => [mode, readJson(file)]));
    checkModes(sharedTokens, modes);
    const pairs = join(src, '..', 'contrast-pairs.json');
    if (!existsSync(pairs)) throw new Error('Color modes need contrast-pairs.json beside the source folder');
    checkContrast(sharedTokens, modes, readJson(pairs));
  }

  // Style Dictionary lets source override include. Two sources would be a collision.
  const withShared = (file) => ({ include: shared, source: [file] });
  const css = [await format(cssConfig(':root', 'squilp/built'), { source: shared })];
  const colors = {};
  // The web tokens after the CSS transforms, primitives included, for tokens.json.
  const webTokens = async (files) =>
    (await (await load(cssConfig(':root', 'squilp/built'), files)).getPlatformTokens('css')).allTokens;
  const catalogModes = {};
  for (const mode of hasModes ? colorModes : []) {
    catalogModes[mode] = await webTokens(withShared(modeFiles[mode]));
    const selector = `[data-color-mode='${mode}']`;
    css.push(await format(cssConfig(mode === colorModes[0] ? `:root,\n${selector}` : selector, 'squilp/mode'), withShared(modeFiles[mode])));
    const { allTokens } = await (await load(nativeConfig, withShared(modeFiles[mode]))).getPlatformTokens('reactNative');
    colors[mode] = Object.fromEntries(allTokens.filter((token) => token.isSource).map((token) => [nativeName(token), token.$value]));
  }

  // Every duration drops to 0 when the device asks for reduced motion. Tailwind's
  // duration-* classes read the same variables, so they follow too.
  const durations = [...tokensIn(sharedTokens)].filter(({ type }) => type === 'duration');
  if (durations.length > 0) {
    const lines = durations.map(({ path }) => `    --squilp-${path.join('-')}: 0s;`);
    css.push(`@media (prefers-reduced-motion: reduce) {\n  :root {\n${lines.join('\n')}\n  }\n}`);
  }

  const tailwind = await format(tailwindConfig, hasModes ? withShared(modeFiles[colorModes[0]]) : { source: shared });

  const native = {};
  for (const platform of ['ios', 'android']) {
    const file = at('platform', `${platform}.tokens.json`);
    const differs = existsSync(file);
    if (differs) checkOverrides(platform, sharedTokens, readJson(file));
    const tokens = nativeStyles(JSON.parse(await format(nativeConfig, differs ? withShared(file) : { source: shared })));
    native[platform] = hasModes ? { ...tokens, color: colors } : tokens;
  }

  const write = (file, content) => {
    mkdirSync(join(dist, file, '..'), { recursive: true });
    writeFileSync(join(dist, file), `${content}\n`);
  };
  write('css/tokens.css', ['/* Generated by Style Dictionary. */', ...css].join('\n\n'));
  write('tailwind.css', tailwind);
  const sharedWeb = await webTokens({ source: shared });
  const catalog = tokenCatalog({ shared: sharedWeb, modes: catalogModes, isBuilt });
  write('text-styles.module.css', textStylesModule(sharedWeb));
  write('tokens.json', JSON.stringify(catalog, null, 2));
  const theme = JSON.stringify(native, null, 2);
  write('react-native/tokens.js', `export default ${theme};`);
  // The same object as a type, so each value keeps its literal type, such as a
  // font weight of 700, which React Native's style types need (0062).
  write('react-native/tokens.d.ts', `declare const tokens: ${theme};\nexport default tokens;`);
}

if (argv[1] === fileURLToPath(import.meta.url)) {
  const here = fileURLToPath(new URL('.', import.meta.url));
  await buildTokens(join(here, 'src'), join(here, 'dist'));
}
