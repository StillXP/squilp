import { tailwindClasses } from './tailwind-format.js';
import { isTextStyle, styleProperties } from './text.js';

// tokens.json: every token an app or component may use, resolved, for the MCP
// server (0063). Primitives stay out (0041) but show at the end of alias chains.

const nameOf = (token) => token.path.filter((part) => part !== '$root').join('.');
const reference = (value) => (typeof value === 'string' ? value.match(/^\{(.+)\}$/)?.[1] : undefined);

// color.background.page → color.neutral.50: each token it points at, in order.
function aliasChain(token, byName) {
  const chain = [];
  let target = reference(token.original.$value);
  while (target && !chain.includes(target)) {
    chain.push(target);
    target = reference(byName.get(target)?.original.$value);
  }
  return chain;
}

const indexed = (tokens) => new Map(tokens.map((token) => [nameOf(token), token]));
const resolved = (token, byName) => ({ value: token.$value, aliases: aliasChain(token, byName) });

function describe(token) {
  return {
    type: token.$type,
    category: token.path[0],
    ...(token.$description ? { description: token.$description } : {}),
    cssVariable: `--${token.name}`,
    tailwind: tailwindClasses(token),
  };
}

// shared: the web tokens without color modes. modes: the web tokens for each color
// mode, in order, the first being the default. Both are Style Dictionary tokens
// after the CSS transforms. isBuilt says which tokens tokens.css sets.
export function tokenCatalog({ shared, modes, isBuilt }) {
  const sharedByName = indexed(shared);
  const tokens = {};

  for (const token of shared.filter(isBuilt)) {
    tokens[nameOf(token)] = { ...describe(token), ...resolved(token, sharedByName) };
  }

  for (const [mode, modeTokens] of Object.entries(modes)) {
    const byName = indexed(modeTokens);
    for (const token of modeTokens.filter((token) => token.isSource && isBuilt(token))) {
      const name = nameOf(token);
      tokens[name] ??= { ...describe(token), modes: {} };
      tokens[name].modes[mode] = resolved(token, byName);
    }
  }

  // A text style is one Tailwind class that sets five properties from the type scale (0044).
  const styles = Map.groupBy(shared.filter(isTextStyle), (token) => token.path.slice(0, -1).join('.'));
  for (const [name, parts] of styles) {
    const value = Object.fromEntries(
      styleProperties.map((property) => {
        const part = parts.find((token) => token.path.at(-1) === property);
        return [property, reference(part.original.$value) ?? part.$value];
      }),
    );
    tokens[name] = { type: 'textStyle', category: 'text', tailwind: tailwindClasses(parts[0]), value };
  }

  return { modes: Object.keys(modes), tokens };
}
