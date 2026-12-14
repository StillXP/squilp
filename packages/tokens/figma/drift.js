// The drift check for the Figma sync (0046). Reads a figma_import_tokens
// dry-run result and passes only when Figma matches the token sources.
// Figma stores numbers as 32-bit floats, so -0.96 comes back as
// -0.9599999785; a number within TOLERANCE of the source counts as equal.
// Colors come back as 8-digit hex when they have alpha, and Figma rounds its
// float32 alpha to a byte: 0.7 is stored as 0.69999999 and shows as B2.
import console from 'node:console';
import { readFileSync } from 'node:fs';
import { argv, exit } from 'node:process';
import { fileURLToPath } from 'node:url';

export const TOLERANCE = 0.001;

// A color as upper-case hex, with the alpha byte Figma would show when alpha is under 1.
export function colorHex(value) {
  if (typeof value === 'string') return /^#[0-9a-f]{6}([0-9a-f]{2})?$/i.test(value) ? value.toUpperCase().replace(/^(#[0-9A-F]{6})FF$/, '$1') : null;
  if (value === null || typeof value !== 'object' || typeof value.hex !== 'string') return null;
  const alpha = value.alpha ?? 1;
  if (alpha >= 1) return value.hex.toUpperCase();
  const byte = Math.round(Math.fround(alpha) * 255);
  return `${value.hex.toUpperCase()}${byte.toString(16).toUpperCase().padStart(2, '0')}`;
}
const sameColor = (a, b) => colorHex(a) !== null && colorHex(a) === colorHex(b);

const number = (literal) => (literal !== null && typeof literal === 'object' ? literal.value : literal);
const sameNumber = (a, b) => typeof number(a) === 'number' && typeof number(b) === 'number' && Math.abs(number(a) - number(b)) < TOLERANCE;

export function onlyRounding({ before, after, changes }) {
  if (changes?.scopes || changes?.codeSyntax) return false;
  const modes = new Set([...Object.keys(before ?? {}), ...Object.keys(after ?? {})]);
  return modes.size > 0 && [...modes].every((mode) => {
    const [a, b] = [before?.[mode]?.literal, after?.[mode]?.literal];
    return sameNumber(a, b) || sameColor(a, b);
  });
}

export function checkDrift({ diff }) {
  const problems = [];
  for (const kind of ['toCreate', 'toRename', 'toDelete']) {
    for (const item of diff.samples[kind]) problems.push(`${kind}: ${item.path}`);
  }
  const rounding = diff.samples.toUpdate.filter(onlyRounding);
  for (const item of diff.samples.toUpdate) if (!onlyRounding(item)) problems.push(`toUpdate: ${item.path}`);
  if (Object.values(diff.truncated ?? {}).some(Boolean)) problems.push('the dry run left out some changes; resolve the ones shown and run it again');
  return { unchanged: diff.summary.unchanged, rounding: rounding.length, problems };
}

if (argv[1] === fileURLToPath(import.meta.url)) {
  if (!argv[2]) {
    console.error('Usage: node figma/drift.js <dry-run result.json>');
    exit(2);
  }
  const { unchanged, rounding, problems } = checkDrift(JSON.parse(readFileSync(argv[2], 'utf8')));
  console.log(`${unchanged} unchanged, ${rounding} within ${TOLERANCE} of the source.`);
  if (problems.length > 0) {
    console.error(`Figma has drifted from the tokens:\n  ${problems.join('\n  ')}`);
    exit(1);
  }
  console.log('No drift.');
}
