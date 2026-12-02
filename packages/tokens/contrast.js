import { tokensIn } from './names.js';

const reference = /^\{(.+)\}$/;

// WCAG 2 relative luminance of a hex color.
function luminance(hex) {
  const channels = hex.slice(1).match(/../g).map((pair) => parseInt(pair, 16) / 255);
  const [r, g, b] = channels.map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

// WCAG 2 contrast ratio, from 1 to 21.
export function contrast(a, b) {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

// Each mode's roles as hex, named without "color.", such as background.accent.hover.
function rolesIn(shared, mode) {
  const hex = new Map([...tokensIn(shared)].map(({ path, value }) => [path.join('.'), value?.hex]));
  return new Map(
    [...tokensIn(mode)].map(({ path, value }) => [path.slice(1).join('.'), hex.get(String(value).match(reference)?.[1])]),
  );
}

const list = (value) => [value].flat();
const pairKey = (mode, foreground, background) => `${mode}: ${foreground} on ${background}`;

// Every pair to check, in every mode, with its target and result.
export function contrastResults(shared, modes, pairs) {
  const results = [];
  for (const [mode, tokens] of Object.entries(modes)) {
    const roles = rolesIn(shared, tokens);
    for (const group of pairs.pairs) {
      for (const foreground of list(group.foreground)) {
        for (const background of list(group.background)) {
          const target = pairs.targets[group.kind]?.[mode];
          const [a, b] = [roles.get(foreground), roles.get(background)];
          const ratio = a && b ? contrast(a, b) : undefined;
          results.push({ mode, foreground, background, kind: group.kind, target, ratio });
        }
      }
    }
  }
  return results;
}

// Returns what is wrong with the contrast. Empty when every pair reaches its target.
export function contrastProblems(shared, modes, pairs) {
  const found = [];
  const results = contrastResults(shared, modes, pairs);
  const exceptions = new Map((pairs.exceptions ?? []).map((e) => [pairKey(e.mode, e.foreground, e.background), e]));
  const used = new Set();

  for (const { mode, foreground, background, kind, target, ratio } of results) {
    const key = pairKey(mode, foreground, background);
    if (target === undefined) found.push(`${key}: "${kind}" has no target for ${mode}`);
    else if (ratio === undefined) found.push(`${key}: one of these roles does not exist`);
    else if (ratio < target) {
      const exception = exceptions.get(key);
      if (!exception?.reason) found.push(`${key} is ${ratio.toFixed(2)}:1, below ${target}:1`);
      else used.add(key);
    } else if (exceptions.has(key)) {
      found.push(`${key} now reaches ${target}:1. Remove its exception`);
      used.add(key);
    }
  }
  for (const key of exceptions.keys()) {
    if (!used.has(key) && !results.some((r) => pairKey(r.mode, r.foreground, r.background) === key)) {
      found.push(`${key}: this exception is not a listed pair`);
    }
  }

  // Every text and border role must be in a pair, or be listed as decorative.
  const paired = new Set(results.flatMap((r) => [r.foreground, r.background]));
  const decorative = pairs.decorative ?? {};
  for (const tokens of Object.values(modes).slice(0, 1)) {
    for (const name of rolesIn(shared, tokens).keys()) {
      if (!/^(text|border)\./.test(name) || paired.has(name)) continue;
      if (!decorative[name]) found.push(`${name} is not in any contrast pair. Add a pair, or list it as decorative with a reason`);
    }
  }
  for (const [name, reason] of Object.entries(decorative)) {
    if (!reason) found.push(`${name}: a decorative role needs a reason`);
    if (paired.has(name)) found.push(`${name} is in a pair, so it is not decorative`);
  }
  return found;
}

export function checkContrast(shared, modes, pairs) {
  const found = contrastProblems(shared, modes, pairs);
  if (found.length > 0) throw new Error(`Invalid contrast:\n${found.join('\n')}`);
}
