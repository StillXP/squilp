// Rolldown does not promise to keep 'use client', so every source file that
// starts with it must still start with it in dist (decision record 0065).
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const directive = /^\s*['"]use client['"]/;
const sources = readdirSync(new URL('src/', import.meta.url), { recursive: true })
  .filter((file) => /\.tsx?$/.test(file) && !/\.(d|stories)\.tsx?$/.test(file))
  .map((file) => file.replaceAll('\\', '/'));

test('every client component keeps its directive in dist', () => {
  for (const file of sources) {
    const source = readFileSync(new URL(`src/${file}`, import.meta.url), 'utf8');
    if (!directive.test(source)) continue;
    const built = new URL(`dist/${file.replace(/\.tsx?$/, '.js')}`, import.meta.url);
    assert.ok(existsSync(built), `${file} has no built file`);
    assert.match(readFileSync(built, 'utf8'), directive, `${file} lost 'use client'`);
  }
});

test('the build writes one stylesheet and a file per component', () => {
  assert.ok(existsSync(new URL('dist/styles.css', import.meta.url)));
  for (const name of ['Text', 'Heading', 'Icon', 'Stack', 'Grid']) {
    assert.ok(existsSync(new URL(`dist/components/${name}/${name}.js`, import.meta.url)), name);
  }
});
