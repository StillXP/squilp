// The drift check in CI (0051). Figma's variables API needs an Enterprise plan,
// so CI cannot read the library. Instead each sync, once its drift check passes,
// commits snapshot.json: the library's variables (from figma_export_tokens) and
// styles (from the Figma script's result). CI compares the snapshot with the
// token sources, so a token change that has not reached Figma shows up.
//
//   node figma/snapshot.js write <export.json> <script-result.json>
//   node figma/snapshot.js check [--strict]
//
// check prints a notice and exits 0 when the snapshot is out of date; with
// --strict, on the release pull request, it fails.
import console from 'node:console';
import { readFileSync, writeFileSync } from 'node:fs';
import { argv, env, exit } from 'node:process';
import { fileURLToPath } from 'node:url';
import { colorHex, TOLERANCE } from './drift.js';
import { figmaImport } from './import.js';

const EXT = 'figma-console-mcp';
const isLeaf = (node) => node !== null && typeof node === 'object' && '$value' in node;

// Every leaf of a tree, with its path. A token kept under "@" takes its group's path.
function leaves(node, path = [], out = []) {
  if (isLeaf(node)) out.push({ path, token: node });
  else
    for (const [key, value] of Object.entries(node ?? {}))
      if (!key.startsWith('$') && value && typeof value === 'object') leaves(value, key === '@' ? path : [...path, key], out);
  return out;
}

// One value, the same way for both sides: references as written, colors as
// upper-case hex (8 digits with alpha, as Figma rounds it), dimensions and numbers as numbers, everything else as is.
function plain(value) {
  if (typeof value === 'string') return colorHex(value) ?? value;
  if (value && typeof value === 'object') {
    if ('reference' in value) return value.reference;
    if ('literal' in value) return plain(value.literal);
    if ('hex' in value) return colorHex(value);
    if ('value' in value) return value.value;
  }
  return value;
}

const sorted = (object) => Object.fromEntries(Object.entries(object).sort(([a], [b]) => a.localeCompare(b)));

// The snapshot of the library, from a DTCG export and the Figma script's result.
// No file key, variable IDs or times: the snapshot only says what Figma holds.
export function makeSnapshot(exported, scriptResult) {
  const variables = {};
  for (const [key, collection] of Object.entries(exported)) {
    if (key.startsWith('$')) continue;
    const name = collection.$extensions?.[EXT]?.originalName ?? key;
    for (const { path, token } of leaves(collection)) {
      const ext = token.$extensions?.[EXT] ?? {};
      const values = sorted(Object.fromEntries(Object.entries(ext.lastSyncedValue ?? {}).map(([mode, value]) => [mode, plain(value)])));
      variables[`${name}/${path.join('/')}`] = { values, ...(ext.scopes ? { scopes: ext.scopes } : {}) };
    }
  }
  return { variables: sorted(variables), styles: scriptResult.snapshot };
}

// What the snapshot should say, from the token sources.
export function expectedSnapshot(src) {
  const { doc, styles, effects, grids } = figmaImport(src);
  const variables = {};
  for (const [collection, tree] of Object.entries(doc)) {
    for (const { path, token } of leaves(tree)) {
      const ext = token.$extensions?.[EXT] ?? {};
      const values = sorted({ [ext.primaryMode]: plain(token.$value), ...Object.fromEntries(Object.entries(ext.modes ?? {}).map(([mode, value]) => [mode, plain(value)])) });
      variables[`${collection}/${path.join('/')}`] = { values, ...(ext.scopes ? { scopes: ext.scopes } : {}) };
    }
  }
  return {
    variables: sorted(variables),
    styles: {
      text: sorted(Object.fromEntries(styles.map(({ name, bindings }) => [name, bindings]))),
      effects: sorted(Object.fromEntries(effects.map(({ name, shadow }) => [name, shadow]))),
      grids: sorted(Object.fromEntries(grids.map(({ name, bindings }) => [name, bindings]))),
    },
  };
}

const same = (a, b) => (typeof a === 'number' && typeof b === 'number' ? Math.abs(a - b) < TOLERANCE : JSON.stringify(a) === JSON.stringify(b));

// What differs between the snapshot and the sources. Scopes count only where
// the sources set them: Figma's export leaves out empty and default scopes alike.
export function compareSnapshot(snapshot, expected) {
  const problems = [];
  const names = new Set([...Object.keys(snapshot.variables), ...Object.keys(expected.variables)]);
  for (const name of names) {
    const have = snapshot.variables[name];
    const want = expected.variables[name];
    if (!have) { problems.push(`${name} is not in Figma`); continue; }
    if (!want) { problems.push(`${name} is in Figma but not in the tokens`); continue; }
    const modes = new Set([...Object.keys(have.values), ...Object.keys(want.values)]);
    for (const mode of modes) {
      if (!same(have.values[mode], want.values[mode])) problems.push(`${name} (${mode}) is ${JSON.stringify(have.values[mode])} in Figma, ${JSON.stringify(want.values[mode])} in the tokens`);
    }
    if (want.scopes && !same(have.scopes ?? [], want.scopes)) problems.push(`${name} is offered in ${JSON.stringify(have.scopes ?? [])} in Figma, ${JSON.stringify(want.scopes)} in the tokens`);
  }
  for (const kind of ['text', 'effects', 'grids']) {
    const have = snapshot.styles?.[kind] ?? {};
    const want = expected.styles[kind];
    for (const name of new Set([...Object.keys(have), ...Object.keys(want)])) {
      if (!have[name]) problems.push(`${kind} style ${name} is not in Figma`);
      else if (!want[name]) problems.push(`${kind} style ${name} is in Figma but not in the tokens`);
      else {
        for (const field of new Set([...Object.keys(have[name]), ...Object.keys(want[name])])) {
          if (!same(have[name][field], want[name][field])) problems.push(`${kind} style ${name} ${field} is ${JSON.stringify(have[name][field])} in Figma, ${JSON.stringify(want[name][field])} in the tokens`);
        }
      }
    }
  }
  return problems;
}

if (argv[1] === fileURLToPath(import.meta.url)) {
  const here = (path) => fileURLToPath(new URL(path, import.meta.url));
  const [command, ...rest] = argv.slice(2);
  if (command === 'write' && rest.length === 2) {
    const snapshot = makeSnapshot(JSON.parse(readFileSync(rest[0], 'utf8')), JSON.parse(readFileSync(rest[1], 'utf8')));
    if (!snapshot.styles) throw new Error('The script result has no snapshot: run the current dist/figma/figma-script.js');
    writeFileSync(here('snapshot.json'), `${JSON.stringify(snapshot, null, 2)}\n`);
    console.log(`Wrote figma/snapshot.json: ${Object.keys(snapshot.variables).length} variables.`);
  } else if (command === 'check') {
    const strict = rest.includes('--strict');
    const problems = compareSnapshot(JSON.parse(readFileSync(here('snapshot.json'), 'utf8')), expectedSnapshot(here('../src')));
    // GitHub Actions shows ::notice and ::error lines on the run's summary.
    const annotate = env.GITHUB_ACTIONS ? (level, text) => console.log(`::${level} title=Figma drift::${text}`) : (level, text) => console.log(text);
    if (problems.length === 0) {
      console.log('The Figma snapshot matches the tokens.');
    } else {
      annotate(strict ? 'error' : 'notice', `The tokens have ${problems.length} change(s) Figma does not have yet. Sync the library before the release (packages/tokens/figma/README.md).`);
      for (const problem of problems.slice(0, 20)) console.log(`  ${problem}`);
      if (problems.length > 20) console.log(`  and ${problems.length - 20} more`);
      if (strict) exit(1);
    }
  } else {
    console.error('Usage: node figma/snapshot.js write <export.json> <script-result.json> | check [--strict]');
    exit(2);
  }
}
