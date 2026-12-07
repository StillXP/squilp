// The foundation docs pages name tokens and Tailwind classes but no values, so
// they cannot go stale. These tests fail if a page names one that does not exist.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { test } from 'node:test';
import { compile } from 'tailwindcss';

const pages = new URL('../../apps/docs/src/content/docs/foundations/', import.meta.url);
// Git may check the pages out with Windows line endings.
const read = (name) => readFileSync(new URL(name, pages), 'utf8').replace(/\r\n/g, '\n');
const files = readdirSync(pages).filter((name) => name.endsWith('.md'));

test('each foundation has a page with a title and description', () => {
  const foundations = ['color', 'typography', 'layout', 'spacing', 'sizing', 'radius', 'elevation', 'motion', 'iconography', 'layering', 'data-formatting'];
  assert.deepEqual(files.map((name) => name.replace(/\.md$/, '')).sort(), [...foundations].sort());
  for (const name of files) assert.match(read(name), /^---\ntitle: .+\ndescription: .+\n---\n/, name);
});

// Every token path in the sources. A $root value belongs to its group's own name.
function paths(node, prefix = [], out = new Set()) {
  for (const [key, value] of Object.entries(node)) {
    if (key === '$root') out.add(prefix.join('.'));
    else if (key.startsWith('$') || !value || typeof value !== 'object') continue;
    else if ('$value' in value) out.add([...prefix, key].join('.'));
    else paths(value, [...prefix, key], out);
  }
  return out;
}
const src = new URL('src/', import.meta.url);
const tokens = new Set();
for (const name of ['color-mode/light', 'text', 'font', 'space', 'size', 'radius', 'border', 'elevation', 'motion', 'layer', 'layout']) {
  for (const path of paths(JSON.parse(readFileSync(new URL(`${name}.tokens.json`, src), 'utf8')))) tokens.add(path);
}
const roots = new Set([...tokens].map((path) => path.split('.')[0]));
// A name is a token, or a group of tokens such as text.heading.md.
const exists = (name) => tokens.has(name) || [...tokens].some((path) => path.startsWith(`${name}.`));

test('every token a page names exists', () => {
  for (const file of files) {
    for (const [, name] of read(file).matchAll(/`([a-z0-9-]+(?:\.[a-z0-9-]+)+)`/g)) {
      if (!roots.has(name.split('.')[0])) continue;
      assert.ok(exists(name), `${file}: ${name} is not a token`);
    }
  }
});

test('every Tailwind class a page names exists', async () => {
  const require = createRequire(import.meta.url);
  const css = `${readFileSync(require.resolve('tailwindcss/index.css'), 'utf8')}\n${readFileSync(new URL('dist/tailwind.css', import.meta.url), 'utf8')}`;
  // A fresh compiler per class, because a build keeps the classes it has seen.
  const build = async (classes) => (await compile(css)).build(classes);
  const empty = await build([]);
  for (const file of files) {
    const line = read(file).match(/^- \*\*Tailwind:\*\* (.*)$/m)?.[1] ?? '';
    // Variants (sm:) and families (grid-cols-*) are Tailwind's own, not Squilp's.
    const classes = [...line.matchAll(/`([^`]+)`/g)].map((match) => match[1]).filter((name) => !name.includes(':') && !name.includes('*'));
    for (const name of classes) assert.notEqual(await build([name]), empty, `${file}: ${name} makes no CSS`);
  }
});
