import { isTextStyle, styleProperties } from './text.js';

// Tailwind's theme namespaces for each kind of token. One that is not listed
// stops the build, so a token never disappears from the theme unnoticed.
const namespaces = {
  space: ['spacing'],
  'color.background': ['background-color'],
  'color.text': ['text-color'],
  'color.border': ['border-color', 'outline-color'],
  'text.family': ['font'],
  // The type scale, for apps that combine it themselves (0045): text-200,
  // font-semibold, leading-300 and tracking-400.
  'font.size': ['text'],
  'font.weight': ['font-weight'],
  'line-height': ['leading'],
  'letter-spacing': ['tracking'],
  // h-control-md, size-icon-md and min-h-target-min share Tailwind's spacing scale.
  size: ['spacing'],
  radius: ['radius'],
  // border-thin and border-thick. Border colors use other names, such as border-strong.
  'border.width': ['border-width'],
  elevation: ['shadow'],
  'motion.duration': ['transition-duration'],
  'motion.easing': ['ease'],
  layer: ['z-index'],
  // sm: to 2xl:. Tailwind writes these into media queries, where a CSS variable
  // cannot go, so they hold the value itself.
  breakpoint: ['breakpoint'],
  // max-w-content.
  'layout.width': ['container'],
  // Size classes and the grid are for components. Apps use breakpoints and
  // Tailwind's grid-cols-*, gap-* and px-* (0048).
  'size-class': [],
  'layout.grid': [],
};

// Namespaces that need the value, not a variable.
const literal = new Set(['breakpoint']);

// The first one or two words that pick a namespace.
const twoWordKinds = ['color', 'text', 'font', 'border', 'motion', 'layout'];

// text-200 also sets the size's default line height, so a size alone reads well.
function defaultLineHeight(token) {
  // Style Dictionary resolves the reference in place, so read the one in the source.
  const ref = token.original?.$extensions?.squilp?.lineHeight;
  const target = typeof ref === 'string' && ref.match(/^\{(line-height\.[\w-]+)\}$/);
  if (!target) throw new Error(`${token.path.join('.')}: a font size needs a default line height from the line-height scale`);
  return `  --text-${token.path.at(-1)}--line-height: var(--squilp-${target[1].replace('.', '-')});`;
}

// Each text style becomes one class, such as text-heading-md, that sets all of it
// from the type scale. The styles have no variables of their own (0044).
function scaleVariable(token) {
  const target = typeof token.original.$value === 'string' && token.original.$value.match(/^\{(.+)\}$/);
  if (!target) throw new Error(`${token.path.join('.')}: a text style property must point at the type scale`);
  return `var(--squilp-${target[1].replaceAll('.', '-')})`;
}

function textUtilities(tokens) {
  const styles = Map.groupBy(tokens.filter(isTextStyle), (token) => token.path.slice(0, -1).join('-'));
  return [...styles].map(([name, parts]) => {
    const lines = styleProperties.map((property) => {
      const token = parts.find((part) => part.path.at(-1) === property);
      if (!token) throw new Error(`${name}: the text style has no ${property}`);
      return `  ${property}: ${scaleVariable(token)};`;
    });
    return `@utility ${name} {\n${lines.join('\n')}\n}`;
  });
}

// An element is dark when it is in a dark area, unless a nested area sets
// another mode. A dark area inside that one is not supported.
const darkArea = "[data-color-mode='dark']";
const otherArea = `${darkArea} [data-color-mode]:not(${darkArea})`;
const darkVariant = `&:where(${darkArea}, ${darkArea} *):not(:where(${otherArea}, ${otherArea} *))`;

// The namespaces a token goes in, and the rest of its name after them.
function themeNames(token) {
  const path = token.path.filter((part) => part !== '$root');
  const kind = twoWordKinds.includes(path[0]) ? path.slice(0, 2) : path.slice(0, 1);
  const found = namespaces[kind.join('.')];
  if (!found) {
    throw new Error(`${path.join('.')}: "${kind.join('.')}" has no Tailwind namespace`);
  }
  return { kind: kind.join('.'), found, rest: path.slice(kind.length) };
}

function themeVariables(token) {
  const { kind, found, rest } = themeNames(token);
  const value = (namespace) => (literal.has(namespace) ? token.$value : `var(--${token.name})`);
  const lines = found.map((namespace) => `  --${[namespace, ...rest].join('-')}: ${value(namespace)};`);
  return kind === 'font.size' ? [...lines, defaultLineHeight(token)] : lines;
}

// The utilities that read each namespace, listed for the MCP server (0063). The
// spacing scale feeds many more, such as px-, min-h- and inset-; these are the usual ones.
const utilities = {
  spacing: ['p', 'm', 'gap', 'w', 'h', 'size'],
  'background-color': ['bg'],
  'text-color': ['text'],
  'border-color': ['border'],
  'outline-color': ['outline'],
  font: ['font'],
  text: ['text'],
  'font-weight': ['font'],
  leading: ['leading'],
  tracking: ['tracking'],
  radius: ['rounded'],
  'border-width': ['border'],
  shadow: ['shadow'],
  'transition-duration': ['duration'],
  ease: ['ease'],
  'z-index': ['z'],
  container: ['max-w'],
};

// The Tailwind classes that use a token, such as bg-accent-hover. A breakpoint is
// a variant, such as md:. A text style is one class of its own, such as text-heading-md.
export function tailwindClasses(token) {
  if (isTextStyle(token)) return [token.path.slice(0, -1).join('-')];
  const { found, rest } = themeNames(token);
  return found.flatMap((namespace) => {
    const name = rest.join('-');
    if (namespace === 'breakpoint') return [`${name}:`];
    const prefixes = utilities[namespace];
    if (!prefixes) throw new Error(`${token.path.join('.')}: the "${namespace}" namespace has no utilities listed`);
    return prefixes.map((prefix) => `${prefix}-${name}`);
  });
}

export function tailwindTheme({ dictionary }) {
  const variables = dictionary.allTokens.filter((token) => !isTextStyle(token)).flatMap(themeVariables);
  const hasText = dictionary.allTokens.some(isTextStyle);
  // Preflight sets the page's font from these.
  const defaults = hasText
    ? [
        '  --default-font-family: var(--squilp-text-family-default);',
        '  --default-mono-font-family: var(--squilp-text-family-code);',
      ]
    : [];
  return `/* Generated by Style Dictionary. Import after tailwindcss and tokens.css. */
@custom-variant dark (${darkVariant});

/* Turns off Tailwind's default palette and scales. */
@theme {
  --*: initial;
}

/* inline keeps the Squilp variable in each class, so modes apply where they are set. */
@theme inline {
${[...variables, ...defaults].join('\n')}
}
${textUtilities(dictionary.allTokens)
  .map((utility) => `\n${utility}\n`)
  .join('')}`;
}
