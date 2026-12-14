import type { Token, TokenCatalog } from './data.js';

// Finding tokens from what an agent has in hand: a token name, a CSS variable,
// a Tailwind class or a raw value (0131). The server never computes a value: it
// only compares against the values the tokens build wrote (0063).

export type MatchedBy = 'name' | 'cssVariable' | 'tailwind' | 'value';

export interface Resolved {
  matchedBy: MatchedBy;
  names: string[];
}

// The utility a class sets, without variants such as hover: or data-[state=open]:,
// the important mark or a minus sign.
export function utilityOf(className: string): string {
  let depth = 0;
  let start = 0;
  for (let index = 0; index < className.length; index += 1) {
    const char = className[index];
    if (char === '[' || char === '(') depth += 1;
    else if (char === ']' || char === ')') depth -= 1;
    else if (char === ':' && depth === 0) start = index + 1;
  }
  return className.slice(start).replace(/^!/, '').replace(/!$/, '').replace(/^-/, '');
}

// Side and axis forms share their base's tokens: px-stack-sm is p-stack-sm,
// rounded-t-control is rounded-control, min-w-control-sm is w-control-sm.
export function baseOf(utility: string): string {
  return utility
    .replace(/^(p|m)[xytrblse](?=-)/, '$1')
    .replace(/^(gap|space|inset|scroll-[mp])-[xy](?=-)/, '$1')
    .replace(/^(?:inset|top|right|bottom|left|start|end|space|scroll-[mp]|translate(?:-[xy])?)(?=-)/, 'p')
    .replace(/^(rounded)-(?:[tblrse]|tl|tr|bl|br|ss|se|es|ee)(?=-)/, '$1')
    .replace(/^(border)-[xytrblse](?=-)/, '$1')
    .replace(/^(?:min|max)-([wh])(?=-)/, '$1');
}

const toPixels = (value: string): number | undefined => {
  const match = /^(-?\d*\.?\d+)(px|rem)$/.exec(value.trim().toLowerCase());
  if (!match) return undefined;
  return Number(match[1]) * (match[2] === 'rem' ? 16 : 1);
};
const toSeconds = (value: string): number | undefined => {
  const match = /^(\d*\.?\d+)(ms|s)$/.exec(value.trim().toLowerCase());
  if (!match) return undefined;
  return Number(match[1]) / (match[2] === 'ms' ? 1000 : 1);
};

// Whether a token's value equals a raw value, as 16px equals 1rem and 120ms equals 0.12s.
export function sameValue(tokenValue: unknown, raw: string): boolean {
  if (typeof tokenValue !== 'string') return false;
  const a = tokenValue.trim().toLowerCase();
  const b = raw.trim().toLowerCase();
  if (a === b) return true;
  const [pa, pb] = [toPixels(a), toPixels(b)];
  if (pa !== undefined && pb !== undefined) return Math.abs(pa - pb) < 0.001;
  const [sa, sb] = [toSeconds(a), toSeconds(b)];
  if (sa !== undefined && sb !== undefined) return Math.abs(sa - sb) < 0.0001;
  return false;
}

// Tokens whose value, in any color mode, is this raw value; the semantic ones only,
// since primitives are not for use (0041).
export function tokensWithValue(catalog: TokenCatalog, raw: string): string[] {
  return Object.entries(catalog.tokens)
    .filter(([, token]) =>
      token.modes ? Object.values(token.modes).some(({ value }) => sameValue(value, raw)) : sameValue(token.value, raw),
    )
    .map(([name]) => name);
}

export function resolve(catalog: TokenCatalog, query: string): Resolved | undefined {
  const entries = Object.entries(catalog.tokens);
  const raw = query.trim();
  const named = (test: (name: string, token: Token) => boolean) => entries.filter(([name, token]) => test(name, token)).map(([name]) => name);

  if (catalog.tokens[raw]) return { matchedBy: 'name', names: [raw] };

  const variable = /^(?:var\(\s*)?(--[\w-]+)\s*\)?$/.exec(raw)?.[1];
  if (variable) {
    const names = named((_, token) => token.cssVariable === variable);
    return names.length > 0 ? { matchedBy: 'cssVariable', names } : undefined;
  }

  const utility = utilityOf(raw);
  const byClass = named((_, token) => token.tailwind.includes(utility));
  if (byClass.length === 0) byClass.push(...named((_, token) => token.tailwind.includes(baseOf(utility))));
  if (byClass.length > 0) return { matchedBy: 'tailwind', names: byClass };

  const byValue = tokensWithValue(catalog, raw);
  if (byValue.length > 0) return { matchedBy: 'value', names: byValue };
  return undefined;
}

// Token names that share a word with the query, for a hint when nothing matched.
export function similarTokens(catalog: TokenCatalog, query: string, limit = 8): string[] {
  const words = query.toLowerCase().split(/[^a-z0-9]+/).filter((word) => word.length > 1 && word !== 'squilp' && word !== 'var');
  if (words.length === 0) return [];
  return Object.keys(catalog.tokens)
    .map((name) => ({ name, score: words.filter((word) => name.includes(word)).length }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name))
    .slice(0, limit)
    .map(({ name }) => name);
}
