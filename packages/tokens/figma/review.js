// The review page for the Figma sync (0046): turns a figma_import_tokens dry-run
// result into dist/figma/review.html, so the owner can see what an import would
// change before approving it. The page only shows; approval stays with the owner.
import console from 'node:console';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { argv, exit } from 'node:process';
import { fileURLToPath } from 'node:url';
import { onlyRounding, TOLERANCE } from './drift.js';

const EXT = 'figma-console-mcp';
const isLeaf = (node) => node !== null && typeof node === 'object' && '$value' in node;
const esc = (text) => String(text).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const collectionId = (set) => set.toLowerCase().replace(/[^a-z0-9]+/g, '-');

// Every variable in the import, by its dry-run path ("Color::color.text.muted")
// and by its reference name ("color.color.text.muted"), with a value per mode.
function variables(doc) {
  const byPath = new Map();
  const byRef = new Map();
  const walk = (set, node, path) => {
    if (isLeaf(node)) {
      const ext = node.$extensions?.[EXT] ?? {};
      const entry = { set, path: path.join('.'), type: node.$type, modes: { [ext.primaryMode ?? 'Value']: node.$value, ...ext.modes }, scopes: ext.scopes };
      byPath.set(`${set}::${entry.path}`, entry);
      byRef.set(`${collectionId(set)}.${entry.path}`, entry);
      return;
    }
    for (const [key, value] of Object.entries(node)) {
      if (key.startsWith('$') || !value || typeof value !== 'object') continue;
      walk(set, value, key === '@' ? path : [...path, key]);
    }
  };
  for (const [set, tree] of Object.entries(doc)) walk(set, tree, []);
  return { byPath, byRef };
}

const refName = (value) => (typeof value === 'string' ? value.match(/^\{(.+)\}$/)?.[1] : undefined);
const hexOf = (value) => (typeof value === 'string' && /^#[0-9a-f]{3,8}$/i.test(value) ? value.toLowerCase() : value?.hex?.toLowerCase());
const numberOf = (value) => (typeof value === 'number' ? value : typeof value?.value === 'number' ? value.value : undefined);

// A value as Figma or the tokens hold it: a literal, a DTCG object or a reference.
// References resolve through `lookup`, which gives the target's value.
function show(value, lookup, depth = 0) {
  const ref = refName(value);
  if (ref) {
    const target = depth < 5 ? lookup(ref) : undefined;
    const resolved = target === undefined ? '' : show(target, lookup, depth + 1);
    return `<span class="ref">${esc(ref.replace(/^[^.]+\./, ''))}</span>${resolved ? ` ${resolved}` : ''}`;
  }
  const hex = hexOf(value);
  if (hex) return `<span class="swatch" style="background:${esc(hex)}"></span><code>${esc(hex)}</code>`;
  const number = numberOf(value);
  if (number !== undefined) return `<code>${esc(+number.toFixed(4))}${value?.unit ? ` ${esc(value.unit)}` : ''}</code>`;
  if (value === undefined) return '<span class="none">none</span>';
  return `<code>${esc(Array.isArray(value) ? value.join(', ') : value)}</code>`;
}

const cellValue = (cell) => (cell && 'reference' in cell ? `{${cell.reference.replace(/^\{|\}$/g, '')}}` : cell?.literal);

function delta(before, after) {
  const [a, b] = [numberOf(before), numberOf(after)];
  if (a === undefined || b === undefined || refName(before) || refName(after)) return '';
  const d = +(b - a).toFixed(4);
  return d ? `<span class="delta">${d > 0 ? '+' : ''}${d}</span>` : '';
}

function updateRows(item, current, figmaBefore) {
  const rows = [];
  const modes = [...new Set([...Object.keys(item.before ?? {}), ...Object.keys(item.after ?? {})])].filter((mode) => mode !== 'scopes');
  for (const mode of modes) {
    const [before, after] = [cellValue(item.before?.[mode]), cellValue(item.after?.[mode])];
    if (JSON.stringify(before) === JSON.stringify(after)) continue;
    rows.push(
      `<tr><td class="mode">${esc(mode)}</td><td>${show(before, (ref) => figmaBefore(ref))}</td><td class="arrow">→</td><td>${show(after, (ref) => current(ref))} ${delta(before, after)}</td></tr>`,
    );
  }
  if (item.changes?.scopes || item.before?.scopes || item.after?.scopes) {
    rows.push(
      `<tr><td class="mode">Scopes</td><td><code>${esc((item.before?.scopes ?? []).join(', ') || 'none')}</code></td><td class="arrow">→</td><td><code>${esc((item.after?.scopes ?? []).join(', ') || 'none')}</code></td></tr>`,
    );
  }
  if (item.changes?.codeSyntax) rows.push('<tr><td class="mode">Code syntax</td><td colspan="3">changed</td></tr>');
  return rows.join('');
}

const [setOf, nameOf] = [(path) => path.split('::')[0], (path) => path.split('::').slice(1).join('::')];
const parentOf = (path) => path.split('.').slice(0, -1).join('.');

// Console MCP lists at most 20 creates. Given Figma's variables (the data of a
// figma_get_variables summary), every import token whose collection or name is
// not in Figma is a create. The list counts only if it matches the dry run's count.
function allCreates(byPath, figma, expected) {
  const collections = new Set(figma.collections.map(({ name }) => name));
  const names = new Set(figma.variable_names);
  const creates = [...byPath.values()]
    .filter(({ set, path }) => !collections.has(set) || !names.has(path.replaceAll('.', '/')))
    .map(({ set, path, type }) => ({ path: `${set}::${path}`, type }));
  return creates.length === expected ? creates : undefined;
}

export function reviewPage({ diff }, doc, { file = '', generated = new Date().toISOString(), figma } = {}) {
  const { byPath, byRef } = variables(doc);
  const { summary } = diff;
  let { samples, truncated } = diff;
  const listed = truncated?.toCreate && figma ? allCreates(byPath, figma, summary.toCreate) : undefined;
  if (listed) {
    samples = { ...samples, toCreate: listed };
    truncated = { ...truncated, toCreate: false };
  }

  // The tokens' value for a reference, and Figma's current value for it: a
  // target that is itself being updated still has its "before" value in Figma.
  const current = (ref) => {
    const entry = byRef.get(ref);
    return entry ? Object.values(entry.modes)[0] : undefined;
  };
  const before = new Map(samples.toUpdate.map((item) => [`${collectionId(setOf(item.path))}.${nameOf(item.path)}`, item.before]));
  const figmaBefore = (ref) => {
    const cell = before.get(ref);
    return cell ? cellValue(Object.values(cell).find((value) => value && ('literal' in value || 'reference' in value))) : current(ref);
  };

  const rounding = samples.toUpdate.filter(onlyRounding);
  const updates = samples.toUpdate.filter((item) => !onlyRounding(item));

  // Console MCP reports a renamed token as one delete and one create. A delete
  // and a create in the same group are most likely a rename.
  const creates = [...samples.toCreate];
  const deletes = samples.toDelete.map((item) => {
    const index = creates.findIndex((create) => setOf(create.path) === setOf(item.path) && parentOf(nameOf(create.path)) === parentOf(nameOf(item.path)));
    const renamedTo = index === -1 ? undefined : creates.splice(index, 1)[0];
    return { ...item, renamedTo };
  });

  const incomplete = Object.entries(truncated ?? {}).filter(([, cut]) => cut).map(([kind]) => kind);
  const needsReview = deletes.length + samples.toRename.length + updates.length + creates.length;

  const section = (title, note, body) => (body ? `<section><h2>${title}</h2>${note ? `<p class="note">${note}</p>` : ''}${body}</section>` : '');
  const card = (path, inner, tone = '') =>
    `<article class="card ${tone}"><h3><span class="set">${esc(setOf(path))}</span> ${esc(nameOf(path).replaceAll('.', '/'))}</h3>${inner}</article>`;
  const table = (rows) => `<table><thead><tr><th>Mode</th><th>Figma now</th><th></th><th>After import</th></tr></thead><tbody>${rows}</tbody></table>`;
  const values = (path) => {
    const entry = byPath.get(path);
    if (!entry) return '<p class="note">Not found in import.json.</p>';
    return `<table><tbody>${Object.entries(entry.modes)
      .map(([mode, value]) => `<tr><td class="mode">${esc(mode)}</td><td>${show(value, current)}</td></tr>`)
      .join('')}</tbody></table>`;
  };

  // The variables that reference a changed one, and in which modes: a primitive
  // change reaches every semantic token that points at it.
  const usedBy = (path) => {
    const ref = `{${collectionId(setOf(path))}.${nameOf(path)}}`;
    const users = [...byPath.values()]
      .map((entry) => ({ entry, modes: Object.entries(entry.modes).filter(([, value]) => value === ref).map(([mode]) => mode) }))
      .filter(({ modes }) => modes.length > 0);
    if (users.length === 0) return '';
    return `<p class="used">Used by ${users
      .map(({ entry, modes }) => `<strong>${esc(entry.path.replaceAll('.', '/'))}</strong> (${esc(modes.join(', '))})`)
      .join(', ')}</p>`;
  };

  const byCollection = (items, render) => {
    const sets = [...new Set(items.map((item) => setOf(item.path)))];
    return sets.map((set) => `<h3 class="group">${esc(set)}</h3>${items.filter((item) => setOf(item.path) === set).map(render).join('')}`).join('');
  };

  const body = [
    incomplete.length
      ? `<p class="banner">The dry run left out some ${esc(incomplete.join(', '))}. This page is incomplete: don't approve from it. Resolve the changes shown and run the dry run again.</p>`
      : '',
    needsReview === 0 && !incomplete.length ? '<p class="banner ok">Nothing to review: Figma matches the tokens.</p>' : '',
    section(
      'Deletes',
      'In Figma but not in the tokens. A merge keeps them; a replace deletes them, and every layer bound to them loses its link.',
      deletes
        .map((item) =>
          card(
            item.path,
            item.renamedTo
              ? `<p>Probably renamed to <strong>${esc(nameOf(item.renamedTo.path).replaceAll('.', '/'))}</strong>. The import creates a new variable, so layers bound to the old one don't follow it.</p>${values(item.renamedTo.path)}`
              : '<p>No longer in the tokens.</p>',
            'danger',
          ),
        )
        .join(''),
    ),
    section('Renames', '', samples.toRename.map((item) => card(item.path, `<p>Renamed to <strong>${esc(item.to ?? item.newPath ?? '')}</strong>.</p>`, 'danger')).join('')),
    section('Updates', '', byCollection(updates, (item) => card(item.path, table(updateRows(item, current, figmaBefore)) + usedBy(item.path)))),
    section('Creates', 'In the tokens but not in Figma yet.', byCollection(creates, (item) => card(item.path, values(item.path)))),
    rounding.length
      ? `<section><details><summary>${rounding.length} within ${TOLERANCE} of the source: float rounding, not a change</summary>${rounding
          .map((item) => card(item.path, table(updateRows(item, current, figmaBefore))))
          .join('')}</details></section>`
      : '',
  ].join('');

  const counts = [
    ['Deletes', summary.toDelete ?? samples.toDelete.length],
    ['Renames', summary.toRename ?? samples.toRename.length],
    ['Updates', updates.length],
    ['Creates', summary.toCreate ?? samples.toCreate.length],
    ['Rounding', rounding.length],
    ['Unchanged', summary.unchanged],
  ];

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Figma sync review</title>
<style>
  :root { color-scheme: light; font-family: system-ui, sans-serif; color: #1f2329; background: #f6f6f4; }
  body { max-width: 960px; margin: 0 auto; padding: 32px 24px 64px; line-height: 1.45; }
  h1 { font-size: 24px; margin: 0 0 4px; }
  h2 { font-size: 18px; margin: 32px 0 8px; }
  h3 { font-size: 14px; margin: 0 0 8px; font-weight: 600; }
  h3.group { margin: 16px 0 8px; color: #5b6270; text-transform: uppercase; letter-spacing: 0.06em; font-size: 12px; }
  .meta, .note { color: #5b6270; font-size: 14px; margin: 0 0 12px; }
  .counts { display: flex; gap: 8px; flex-wrap: wrap; margin: 16px 0; padding: 0; list-style: none; }
  .counts li { background: #fff; border: 1px solid #dcdcd6; border-radius: 6px; padding: 8px 12px; font-size: 13px; }
  .counts strong { display: block; font-size: 20px; }
  .banner { background: #fde8e6; border: 1px solid #c4372c; border-radius: 6px; padding: 12px 16px; font-weight: 600; }
  .banner.ok { background: #e7f5ea; border-color: #2c7a43; }
  .card { background: #fff; border: 1px solid #dcdcd6; border-radius: 6px; padding: 12px 16px; margin: 0 0 8px; }
  .card.danger { border-left: 4px solid #c4372c; }
  .card p { margin: 0 0 8px; font-size: 14px; }
  .card p.used { margin: 8px 0 0; color: #5b6270; font-size: 13px; }
  .set { color: #5b6270; font-weight: 400; }
  table { border-collapse: collapse; font-size: 13px; }
  th { text-align: left; color: #5b6270; font-weight: 500; padding: 2px 12px 4px 0; }
  td { padding: 4px 12px 4px 0; vertical-align: middle; }
  td.mode { color: #5b6270; white-space: nowrap; }
  td.arrow { color: #5b6270; }
  .swatch { display: inline-block; width: 20px; height: 20px; border-radius: 4px; border: 1px solid rgba(0, 0, 0, 0.2); vertical-align: middle; margin-right: 6px; }
  .ref { font-family: ui-monospace, monospace; font-size: 12px; color: #3a4a8c; margin-right: 6px; }
  .delta { font-family: ui-monospace, monospace; font-size: 12px; color: #5b6270; }
  .none { color: #8a909b; }
  code { font-family: ui-monospace, monospace; font-size: 12px; }
  details summary { cursor: pointer; color: #5b6270; font-size: 14px; margin: 16px 0 8px; }
</style>
</head>
<body>
<h1>Figma sync review</h1>
<p class="meta">Dry run against ${esc(file || 'the file in tokens.config.json')} · generated ${esc(generated)}</p>
<ul class="counts">${counts.map(([label, n]) => `<li><strong>${n}</strong>${label}</li>`).join('')}</ul>
${body}
</body>
</html>
`;
}

if (argv[1] === fileURLToPath(import.meta.url)) {
  // --figma <figma_get_variables summary.json> and --config <tokens config>, then the positional files.
  const options = {};
  const args = [];
  for (let i = 2; i < argv.length; i += 1) {
    if (['--figma', '--config'].includes(argv[i])) options[argv[i].slice(2)] = argv[(i += 1)];
    else args.push(argv[i]);
  }
  const figmaPath = options.figma;
  if (!args[0]) {
    console.error('Usage: node figma/review.js <dry-run result.json> [import.json] [--figma <variables.json>] [--config <tokens config>]');
    exit(2);
  }
  const here = fileURLToPath(new URL('.', import.meta.url));
  const doc = JSON.parse(readFileSync(args[1] ?? join(here, '..', 'dist', 'figma', 'import.json'), 'utf8'));
  const { figmaFile } = JSON.parse(readFileSync(options.config ?? join(here, 'tokens.config.json'), 'utf8'));
  const out = join(here, '..', 'dist', 'figma', 'review.html');
  const figma = figmaPath ? JSON.parse(readFileSync(figmaPath, 'utf8')).data : undefined;
  writeFileSync(out, reviewPage(JSON.parse(readFileSync(args[0], 'utf8')), doc, { file: figmaFile, figma }));
  console.log('Wrote dist/figma/review.html.');
}
