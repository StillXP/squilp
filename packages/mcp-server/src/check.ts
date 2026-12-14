import type { Component, TokenCatalog } from './data.js';
import { baseOf, resolve, tokensWithValue, utilityOf } from './resolve.js';

// check_usage (0131): a quick check of web code an agent has written, before it
// is linted. It finds raw values that bypass Squilp's tokens and Tailwind
// classes that are not in Squilp's theme, and suggests the tokens to use. The
// repo's ESLint rules stay the gate (0030, 0066); this follows the same rules
// without ESLint or the Tailwind compiler, so it can miss what they catch.

export interface Finding {
  line: number;
  found: string;
  problem: string;
  suggestions?: string[];
}

const messages = {
  color: 'Raw colors bypass Squilp tokens. Use a semantic color token.',
  size: 'Raw sizes bypass Squilp tokens. Use a space, size, radius or border token.',
  duration: 'Raw durations bypass Squilp tokens. Use a motion duration token.',
  easing: 'Raw easing bypasses Squilp tokens. Use a motion easing token.',
  layer: 'Plain z-index numbers bypass Squilp tokens. Use a layer token.',
  opacity: 'Plain opacity values bypass Squilp tokens. Use a semantic color instead.',
  text: 'Set text with a text style, such as the text-body-md class, not font properties.',
  scale: 'Use a text style, such as the text-body-md class, not the type scale.',
  unknown: 'This is not a Squilp variable. Primitives are not for use; use a semantic token.',
  theme: 'This class is not in Squilp’s Tailwind theme.',
  component: 'Squilp has no such component. Use one the server lists; never invent one.',
};

// The same restrictions as the repo's Tailwind rules (lint/tailwind.js, 0030).
const numeric = 'z|duration|delay|opacity|backdrop-opacity|border|divide|ring|ring-offset|inset-ring|outline|outline-offset|underline-offset|decoration|stroke';
const fractions = '(?:min-|max-)?[wh]|size|basis|aspect|inset(?:-[xy])?|top|right|bottom|left|start|end|translate(?:-[xy])?';
const restrict: [RegExp, string][] = [
  [/[\])](?:\/[^:]*)?!?$/, 'Bracket and parenthesis values bypass Squilp tokens. Use a Squilp class.'],
  [/(?:^|:)(?:@?(?:min|max)-|@)[[(]/, 'Use a Squilp breakpoint instead of a raw width.'],
  [new RegExp(`(?:^|:)!?-?(?:${numeric})(?:-[xytrblse])?-[0-9][0-9.]*!?$`), 'Plain numbers bypass Squilp tokens here. Use a Squilp class.'],
  [new RegExp(`(?:^|:)(?!!?-?(?:${fractions})-[0-9])[^:/]+/[0-9.]+!?$`), 'Opacity and line-height modifiers bypass Squilp tokens. Use a Squilp class.'],
  [/(?:^|:)!?-?[a-z-]+-px!?$/, 'One-pixel classes bypass Squilp tokens. Use a Squilp class.'],
  [/(?:^|:)!?leading-(?:none|[0-9]{1,2}(?:\.[0-9]+)?)!?$/, 'Use a Squilp line height, such as leading-300, or a text style.'],
  [/(?:^|:)!?ease-(?:linear|initial)!?$/, 'Use a Squilp easing, such as ease-standard.'],
];

// Utilities that take their value from the theme. Others, such as flex or
// grid-cols-3, are layout and are not checked.
const themed = /^(bg|text|border|outline|ring|shadow|inset-shadow|drop-shadow|duration|delay|ease|z|leading|tracking|font|rounded|w|h|size|min-w|max-w|min-h|max-h|p[xytrblse]?|m[xytrblse]?|gap|space|inset|top|right|bottom|left|start|end|translate|opacity|fill|stroke|decoration|divide|from|via|to|accent|caret|placeholder|columns|basis|scroll-[mp][xytrblse]?)(-|$)/;

// Theme-family utilities that Tailwind builds in, with no theme value.
const builtIn = new RegExp(
  '^(?:' +
    [
      'text-(?:left|center|right|justify|start|end|wrap|nowrap|balance|pretty|ellipsis|clip)',
      '(?:bg|text|border|outline|ring|fill|stroke|decoration|accent|caret|from|via|to|divide|shadow|placeholder)-(?:transparent|current|inherit)',
      'bg-(?:none|fixed|local|scroll|cover|contain|auto|repeat(?:-[a-z]+)?|no-repeat|center|top|bottom|left|right|(?:left|right)-(?:top|bottom)|(?:clip|origin)-[a-z]+|blend-[a-z-]+|linear-to-[a-z]+|radial|conic)',
      '(?:border|divide)(?:-[xytrblse])?',
      '(?:border|outline|divide|decoration)-(?:solid|dashed|dotted|double|hidden|none|wavy)',
      'border-(?:collapse|separate)',
      'outline',
      'ring',
      'ring-inset',
      'shadow-none',
      'rounded(?:-(?:[tblrse]|tl|tr|bl|br|ss|se|es|ee))?-(?:none|full)',
      '(?:min-|max-)?[wh]-(?:full|screen|svw|lvw|dvw|svh|lvh|dvh|min|max|fit|auto|none|prose)',
      'size-(?:full|min|max|fit|auto)',
      '(?:m[xytrblse]?|inset(?:-[xy])?|top|right|bottom|left|start|end|basis)-(?:auto|full)',
      'z-auto',
      'decoration-(?:auto|from-font|clone|slice)',
      'fill-none',
      'stroke-none',
      'font-(?:stretch-[a-z-]+|feature-settings)',
      'columns-auto',
      'basis-auto',
    ].join('|') +
    ')$',
);
const fraction = /^-?(?:(?:min-|max-)?[wh]|size|basis|inset(?:-[xy])?|top|right|bottom|left|start|end|translate(?:-[xy])?)-\d+\/\d+$/;

// Where class names are written: class and className attributes, @apply, and
// the usual class helpers.
function classStrings(code: string): { start: number; text: string }[] {
  const found: { start: number; text: string }[] = [];
  const add = (match: RegExpMatchArray, group: number) => {
    const text = match[group];
    if (text === undefined || match.index === undefined) return;
    found.push({ start: match.index + match[0].indexOf(text), text });
  };
  for (const match of code.matchAll(/\bclass(?:Name)?\s*=\s*\{?\s*(["'`])([^"'`]*)\1/g)) add(match, 2);
  for (const match of code.matchAll(/@apply\s+([^;}]+)/g)) add(match, 1);
  for (const call of code.matchAll(/\b(?:cn|clsx|cx|classNames|twMerge|twJoin|cva)\(([^)]*)\)/g)) {
    if (call.index === undefined) continue;
    for (const match of call[1].matchAll(/(["'`])([^"'`]*)\1/g)) {
      if (match.index === undefined) continue;
      found.push({ start: call.index + call[0].indexOf(call[1]) + match.index + 1, text: match[2] });
    }
  }
  return found;
}

const lineAt = (code: string, index: number) => code.slice(0, index).split('\n').length;

function checkClass(catalog: TokenCatalog, classes: Set<string>, name: string): { problem: string; suggestions?: string[] } | undefined {
  if (name.includes('${')) return undefined;
  for (const [pattern, problem] of restrict) if (pattern.test(name)) return { problem, suggestions: suggestFor(catalog, name) };
  const utility = utilityOf(name);
  const root = themed.exec(utility)?.[1];
  if (!root) return undefined;
  if (classes.has(utility) || classes.has(baseOf(utility)) || builtIn.test(utility) || fraction.test(utility)) return undefined;
  const family = baseOf(utility).split('-')[0];
  // Text styles first for text classes, since the type scale is not for use on its own.
  const style = (known: string) => (/^text-(display|heading|body|label|strong|caption|overline|code)/.test(known) ? 0 : /^text-\d/.test(known) ? 2 : 1);
  const suggestions = [...classes]
    .filter((known) => known.split('-')[0] === family && !/^text-\d/.test(known))
    .sort((a, b) => style(a) - style(b))
    .slice(0, 12);
  return { problem: messages.theme, suggestions: suggestions.length > 0 ? suggestions : undefined };
}

// The Squilp classes for the value inside brackets, such as p-[8px].
function suggestFor(catalog: TokenCatalog, name: string): string[] | undefined {
  const inside = /\[([^\]]+)\]/.exec(name)?.[1];
  if (!inside) return undefined;
  const names = tokensWithValue(catalog, inside);
  const classes = names.flatMap((token) => catalog.tokens[token].tailwind);
  return classes.length > 0 ? classes.slice(0, 12) : undefined;
}

// Raw values in the rest of the code: CSS, CSS Modules and style objects.
const scaleVariable = /^--squilp-(font-size|font-weight|line-height|letter-spacing|text-family)-/;
const textProperty = /(?:^|[\s{;,(])(font|font-family|font-size|font-weight|line-height|letter-spacing|fontFamily|fontSize|fontWeight|lineHeight|letterSpacing)\s*:/;
const namedColor = /\b(?:color|background(?:-color)?|backgroundColor|border(?:-color)?|borderColor|fill|stroke|outline-color|outlineColor)\s*:\s*['"]?(red|blue|green|black|white|gray|grey|orange|yellow|purple|pink|navy|teal|silver|maroon|olive|lime|aqua|fuchsia)\b/i;

function checkLine(catalog: TokenCatalog, variables: Set<string>, line: string, number: number): Finding[] {
  const findings: Finding[] = [];
  // Only tokens of the kind the problem asks for: a raw 1rem is a space or a size, not a font size.
  const kinds: Record<string, string[]> = {
    [messages.color]: ['color'],
    [messages.size]: ['space', 'size', 'radius', 'border'],
    [messages.duration]: ['motion'],
  };
  const add = (found: string, problem: string, all?: string[]) => {
    const suggestions = kinds[problem] ? all?.filter((name) => kinds[problem].includes(catalog.tokens[name]?.category)) : all;
    findings.push({ line: number, found, problem, ...(suggestions && suggestions.length > 0 ? { suggestions: suggestions.slice(0, 8) } : {}) });
  };
  const code = line.replace(/\/\/.*$/, '').replace(/\/\*.*?\*\//g, '');

  for (const [found] of code.matchAll(/(?<![\w&-])#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})(?![\w-])/gi)) add(found, messages.color, tokensWithValue(catalog, found));
  for (const [found] of code.matchAll(/\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color-mix)\([^)]*\)/gi)) add(found, messages.color);
  const named = namedColor.exec(code);
  if (named) add(named[1], messages.color);
  for (const match of code.matchAll(/(?<![\w.#-])(\d*\.?\d+)(px|rem|em)\b/gi)) {
    if (Number(match[1]) !== 0) add(match[0], messages.size, tokensWithValue(catalog, match[0]));
  }
  if (/transition|animation|duration|delay/i.test(code)) {
    for (const match of code.matchAll(/(?<![\w.-])(\d*\.?\d+)(ms|s)\b/gi)) {
      if (Number(match[1]) !== 0) add(match[0], messages.duration, tokensWithValue(catalog, match[0]));
    }
  }
  for (const [found] of code.matchAll(/\b(?:cubic-bezier|steps)\([^)]*\)/gi)) add(found, messages.easing);
  const layer = /\bz-?index\s*:\s*['"]?(-?\d+)/i.exec(code);
  if (layer) add(layer[0], messages.layer);
  const opacity = /\bopacity\s*:\s*['"]?(0?\.\d+|0\.\d*)/i.exec(code);
  if (opacity) add(opacity[0], messages.opacity);
  const text = textProperty.exec(code);
  if (text && !/^\s*(?:font|fontFamily)\s*:\s*inherit/.test(code.slice(code.indexOf(text[1])))) add(text[1], messages.text);
  for (const [, name] of code.matchAll(/(--squilp-[\w-]+)/g)) {
    if (scaleVariable.test(name)) add(name, messages.scale);
    else if (!variables.has(name)) add(name, messages.unknown, resolve(catalog, name)?.names);
  }
  return findings;
}

// How many letters must change to turn one name into the other, for misspelt components.
function distance(a: string, b: string): number {
  let previous = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i += 1) {
    const current = [i];
    for (let j = 1; j <= b.length; j += 1) {
      current[j] = Math.min(previous[j] + 1, current[j - 1] + 1, previous[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    previous = current;
  }
  return previous[b.length];
}

// Components used as JSX elements and imported from a Squilp package, such as
// @squilp/react, that its metadata does not know.
function checkComponents(components: Record<string, Component>, code: string): Finding[] {
  const findings: Finding[] = [];
  const known = Object.values(components).map(({ code }) => code);
  for (const imported of code.matchAll(/import\s*(?:type\s*)?\{([^}]*)\}\s*from\s*['"]@squilp\/(?:react|react-native)['"]/g)) {
    for (const part of imported[1].split(',')) {
      const [name, alias] = part.trim().replace(/^type\s+/, '').split(/\s+as\s+/);
      const local = (alias ?? name)?.trim();
      if (!name || !local || !/^[A-Z]/.test(name)) continue;
      const use = new RegExp(`<${local}[\\s/>.]`).exec(code);
      if (!use || known.includes(name)) continue;
      const limit = Math.max(2, Math.floor(name.length / 4));
      const similar = known
        .map((code) => ({ code, distance: distance(code.toLowerCase(), name.toLowerCase()) }))
        .filter(({ distance }) => distance <= limit)
        .sort((a, b) => a.distance - b.distance)
        .map(({ code }) => code);
      findings.push({ line: lineAt(code, use.index), found: name, problem: messages.component, ...(similar.length > 0 ? { suggestions: similar.slice(0, 8) } : {}) });
    }
  }
  return findings;
}

export function checkUsage(catalog: TokenCatalog, code: string, components: Record<string, Component> = {}): Finding[] {
  const classes = new Set(Object.values(catalog.tokens).flatMap((token) => token.tailwind));
  const variables = new Set(Object.values(catalog.tokens).flatMap((token) => (token.cssVariable ? [token.cssVariable] : [])));
  const findings: Finding[] = [];

  // Class strings first; then blank them out, so a bracket value is reported once.
  let rest = code;
  for (const { start, text } of classStrings(code)) {
    for (const name of text.split(/\s+/).filter(Boolean)) {
      const result = checkClass(catalog, classes, name);
      if (result) findings.push({ line: lineAt(code, start), found: name, ...result });
    }
    rest = rest.slice(0, start) + ' '.repeat(text.length) + rest.slice(start + text.length);
  }
  rest.split('\n').forEach((line, index) => findings.push(...checkLine(catalog, variables, line, index + 1)));
  findings.push(...checkComponents(components, code));
  return findings.sort((a, b) => a.line - b.line).map(({ suggestions, ...finding }) => (suggestions ? { ...finding, suggestions } : finding));
}
