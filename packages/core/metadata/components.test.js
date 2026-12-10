// Reads the built token catalog, so @squilp/tokens is a dev dependency and builds first.
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const folder = new URL('components/', import.meta.url);
const files = readdirSync(folder).filter((file) => file.endsWith('.json'));
const components = files.map((file) => JSON.parse(readFileSync(new URL(file, folder), 'utf8')));
const packages = { web: 'react', ios: 'react-native', android: 'react-native' };
const componentsIn = (name) => new URL(`../../${name}/src/components/`, import.meta.url);

// Phase 3's checks from 0032: no component without a file, and no file that
// claims a platform with no component.
test('every supported platform has the component', () => {
  for (const { code, platforms } of components) {
    for (const [platform, { supported }] of Object.entries(platforms)) {
      const source = new URL(`${code}/${code}.tsx`, componentsIn(packages[platform]));
      assert.equal(existsSync(source), supported, `${code} on ${platform}`);
    }
  }
});

test('every component has a metadata file', () => {
  const codes = new Set(components.map(({ code }) => code));
  for (const name of new Set(Object.values(packages))) {
    for (const entry of readdirSync(componentsIn(name), { withFileTypes: true })) {
      if (entry.isDirectory()) assert.ok(codes.has(entry.name), `${name} has ${entry.name} but no metadata file`);
    }
  }
});

test('every token a component lists exists', () => {
  const { tokens } = JSON.parse(readFileSync(new URL('../../tokens/dist/tokens.json', import.meta.url), 'utf8'));
  for (const { code, tokens: used = [] } of components) {
    for (const token of used) assert.ok(token in tokens, `${code} lists ${token}, which is not a token`);
  }
});
