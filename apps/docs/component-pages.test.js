// Component pages follow the template, in the order the plan gives (0057),
// and every component with a metadata file has a page.
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const sections = ['Overview', 'When to use', 'Anatomy', 'Variants and states', 'Platform notes', 'Accessibility', 'Tokens', 'API', "Do and don't", 'Changelog'];

// Git may check the files out with Windows line endings.
const read = (url) => readFileSync(url, 'utf8').replace(/\r\n/g, '\n');
const headings = (text) => [...text.matchAll(/^## (.+)$/gm)].map((match) => match[1].trim());

const pages = new URL('src/content/docs/components/', import.meta.url);
const files = readdirSync(pages).filter((name) => /\.mdx?$/.test(name) && !name.startsWith('index.'));

test('the template has every section, in order', () => {
  assert.deepEqual(headings(read(new URL('component-template.mdx', import.meta.url))), sections);
});

test('every component page has the template sections, in order', () => {
  for (const name of files) {
    const text = read(new URL(name, pages));
    assert.match(text, /^---\ntitle: .+\ndescription: .+\n/, `${name}: title and description`);
    assert.deepEqual(headings(text), sections, name);
  }
});

test('every component with a metadata file has a page', () => {
  const metadata = new URL('../../packages/core/metadata/components/', import.meta.url);
  if (!existsSync(metadata)) return;
  const names = new Set(files.map((name) => name.replace(/\.mdx?$/, '')));
  for (const file of readdirSync(metadata).filter((name) => name.endsWith('.json'))) {
    const name = file.replace(/\.json$/, '');
    assert.ok(names.has(name), `${name} has metadata but no page in src/content/docs/components/`);
  }
});
