// Agents read component props from the metadata the MCP server serves, then
// import what those props name from the React packages (0138: the first eval
// run failed on DataTableColumn). Every type a prop names that @squilp/core
// exports must also be exported by @squilp/react and @squilp/react-native.
// Runs after the build, in the root `pnpm test`.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const core = read('packages/core/dist/components/index.d.ts');
const entries = {
  '@squilp/react': read('packages/react/dist/index.d.ts'),
  '@squilp/react-native': read('packages/react-native/dist/index.d.ts'),
};
const named = (source, id) => new RegExp(`\\b${id}\\b`).test(source);

const metadataDir = new URL('../packages/core/metadata/components/', import.meta.url);
const propTypes = new Map();
for (const file of readdirSync(metadataDir)) {
  const text = readFileSync(new URL(file, metadataDir), 'utf8');
  for (const [, type] of text.matchAll(/"type":\s*"([^"]+)"/g)) {
    for (const id of type.match(/\b[A-Z][A-Za-z0-9]+\b/g) ?? []) {
      if (named(core, id)) propTypes.set(id, file);
    }
  }
}

test('the metadata names some core types', () => {
  assert.ok(propTypes.has('DataTableColumn'));
});

for (const [pkg, entry] of Object.entries(entries)) {
  test(`${pkg} exports every core type the components' props name`, () => {
    const missing = [...propTypes].filter(([id]) => !named(entry, id)).map(([id, file]) => `${id} (${file})`);
    assert.deepEqual(missing, []);
  });
}
