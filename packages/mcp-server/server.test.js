import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { createServer, loadData, searchComponents } from './dist/index.js';

// Made-up components, so the samples never stand in for real metadata. Keyed
// by file name, as metadata.json is.
const sample = (name, code, category, summary, when) => ({
  name,
  code,
  category,
  summary,
  status: 'proposed',
  platforms: { web: { supported: true }, ios: { supported: true }, android: { supported: true } },
  usage: { when: [when], whenNot: [{ situation: 'Going to another page', instead: 'Sample link' }] },
});
const components = {
  'sample-action': sample('Sample action', 'SampleAction', 'Actions', 'Starts an action.', 'Submitting a form'),
  'sample-action-group': sample('Sample action group', 'SampleActionGroup', 'Actions', 'Groups related actions.', 'Several choices'),
  'sample-field': sample('Sample field', 'SampleField', 'Inputs', 'Takes typed text.', 'Entering a team name'),
};

const real = await loadData();
const data = { ...real, components };

async function connect() {
  const [clientSide, serverSide] = InMemoryTransport.createLinkedPair();
  await createServer(data).connect(serverSide);
  const client = new Client({ name: 'test', version: '0.0.0' });
  await client.connect(clientSide);
  return client;
}

const call = async (client, name, args) => {
  const result = await client.callTool({ name, arguments: args });
  return { ...result, body: result.isError ? result.content[0].text : JSON.parse(result.content[0].text) };
};
const read = async (client, uri) => JSON.parse((await client.readResource({ uri })).contents[0].text);

test('the server reports the installed version of the package', async () => {
  const client = await connect();
  const own = JSON.parse(await readFile(new URL('package.json', import.meta.url), 'utf8'));
  assert.equal(client.getServerVersion().version, own.version);
  assert.equal(client.getServerVersion().name, 'squilp');
});

test('loadData reads the installed tokens and component metadata', () => {
  assert.ok(Object.keys(real.tokens.tokens).length > 0);
  assert.deepEqual(real.tokens.modes, ['light', 'dark', 'high-contrast']);
  assert.equal(typeof real.components, 'object');
});

test('every tool is read-only (0010)', async () => {
  const { tools } = await (await connect()).listTools();
  assert.deepEqual(tools.map(({ name }) => name).sort(), ['check_usage', 'get_component', 'get_tokens', 'resolve_token', 'search_components']);
  for (const tool of tools) {
    assert.equal(tool.annotations.readOnlyHint, true, tool.name);
    assert.equal(tool.annotations.destructiveHint, false, tool.name);
  }
});

test('search_components ranks name matches first', async () => {
  const { body } = await call(await connect(), 'search_components', { query: 'action' });
  assert.deepEqual(body.map(({ code }) => code), ['SampleAction', 'SampleActionGroup']);
  assert.deepEqual(Object.keys(body[0]), ['name', 'code', 'category', 'status', 'summary']);
});

test('search_components matches usage, and needs every word', async () => {
  const client = await connect();
  assert.deepEqual((await call(client, 'search_components', { query: 'team name' })).body.map(({ code }) => code), ['SampleField']);
  assert.deepEqual((await call(client, 'search_components', { query: 'team dialog' })).body, []);
});

test('searchComponents ignores case and an empty query', () => {
  const list = Object.values(components);
  assert.deepEqual(searchComponents(list, 'SAMPLE FIELD').map(({ code }) => code), ['SampleField']);
  assert.deepEqual(searchComponents(list, '   '), []);
});

test('get_component finds a component by code or by name', async () => {
  const client = await connect();
  assert.deepEqual((await call(client, 'get_component', { name: 'SampleField' })).body, components['sample-field']);
  assert.deepEqual((await call(client, 'get_component', { name: 'sample field' })).body, components['sample-field']);
});

test('get_component refuses a component that does not exist, and suggests others', async () => {
  const result = await call(await connect(), 'get_component', { name: 'action' });
  assert.equal(result.isError, true);
  assert.match(result.body, /no component "action"\. Similar: SampleAction, SampleActionGroup/);
});

test('get_tokens filters by category and keeps every mode', async () => {
  const { body } = await call(await connect(), 'get_tokens', { category: 'color' });
  const names = Object.keys(body.tokens);
  assert.ok(names.length > 0 && names.every((name) => name.startsWith('color.')));
  assert.deepEqual(Object.keys(body.tokens['color.background.page'].modes), real.tokens.modes);
});

test('get_tokens in one mode gives each color one value and its aliases', async () => {
  const { body } = await call(await connect(), 'get_tokens', { category: 'color', mode: 'dark' });
  const page = body.tokens['color.background.page'];
  assert.equal(page.modes, undefined);
  assert.deepEqual({ value: page.value, aliases: page.aliases }, real.tokens.tokens['color.background.page'].modes.dark);
  assert.deepEqual(page.tailwind, ['bg-page']);
});

test('get_tokens refuses a category or mode that does not exist', async () => {
  const client = await connect();
  assert.equal((await client.callTool({ name: 'get_tokens', arguments: { category: 'colour' } })).isError, true);
  assert.equal((await client.callTool({ name: 'get_tokens', arguments: { mode: 'sepia' } })).isError, true);
});

test('the resources list the tokens, each category and each component', async () => {
  const client = await connect();
  const { resources } = await client.listResources();
  const uris = resources.map(({ uri }) => uri);
  for (const uri of ['squilp://tokens', 'squilp://components', 'squilp://tokens/color', 'squilp://tokens/space', 'squilp://components/SampleField']) {
    assert.ok(uris.includes(uri), uri);
  }
});

test('the resources serve the same data as the tools', async () => {
  const client = await connect();
  assert.deepEqual(await read(client, 'squilp://tokens'), real.tokens);
  assert.deepEqual(Object.keys((await read(client, 'squilp://tokens/space')).tokens), Object.keys(real.tokens.tokens).filter((name) => name.startsWith('space.')));
  assert.deepEqual((await read(client, 'squilp://components')).map(({ code }) => code), Object.values(components).map(({ code }) => code));
  assert.deepEqual(await read(client, 'squilp://components/SampleAction'), components['sample-action']);
});

test('a resource that does not exist is an error', async () => {
  const client = await connect();
  await assert.rejects(client.readResource({ uri: 'squilp://components/Nothing' }), /no component "Nothing"/);
  await assert.rejects(client.readResource({ uri: 'squilp://tokens/colour' }), /no token category "colour"/);
});

test('resolve_token finds a token by name, CSS variable or Tailwind class', async () => {
  const client = await connect();
  for (const [query, matchedBy] of [
    ['color.text.muted', 'name'],
    ['--squilp-color-text-muted', 'cssVariable'],
    ['var(--squilp-color-text-muted)', 'cssVariable'],
    ['text-muted', 'tailwind'],
    ['hover:text-muted', 'tailwind'],
  ]) {
    const { body } = await call(client, 'resolve_token', { query });
    assert.equal(body.matchedBy, matchedBy, query);
    assert.deepEqual(Object.keys(body.tokens), ['color.text.muted'], query);
  }
  const { body } = await call(client, 'resolve_token', { query: 'px-stack-sm' });
  assert.deepEqual(Object.keys(body.tokens), ['space.stack.sm'], 'a side form shares its base token');
});

test('resolve_token finds tokens by raw value, across units, and in one mode', async () => {
  const client = await connect();
  const muted = real.tokens.tokens['color.text.muted'].modes.light.value;
  const byColor = await call(client, 'resolve_token', { query: muted.toUpperCase(), mode: 'light' });
  assert.equal(byColor.body.matchedBy, 'value');
  assert.ok('color.text.muted' in byColor.body.tokens);
  assert.equal(byColor.body.tokens['color.text.muted'].value, muted, 'one value in the mode given');
  const fast = real.tokens.tokens['motion.duration.fast'].value;
  const inMs = `${Math.round(Number.parseFloat(fast) * (fast.endsWith('ms') ? 1 : 1000))}ms`;
  const byDuration = await call(client, 'resolve_token', { query: inMs });
  assert.ok('motion.duration.fast' in byDuration.body.tokens, inMs);
});

test('resolve_token refuses what matches nothing, and suggests tokens', async () => {
  const client = await connect();
  const { isError, body } = await call(client, 'resolve_token', { query: '--squilp-color-text-mute' });
  assert.equal(isError, true);
  assert.match(body, /color\.text\.muted/);
});

test('check_usage passes code that uses Squilp only', async () => {
  const client = await connect();
  const code = [
    '<section className="flex flex-col gap-stack-md p-inset-md bg-raised rounded-container shadow-raised md:grid md:grid-cols-3">',
    '  <h2 className="text-heading-md text-default">Standings</h2>',
    '  <p className={cn("text-body-sm text-muted", open && "data-[state=open]:flex w-1/2 mx-auto text-center")}>12 teams</p>',
    '</section>',
    '.note { color: var(--squilp-color-text-muted); padding: var(--squilp-space-inset-sm); margin: 0; }',
  ].join('\n');
  const { body } = await call(client, 'check_usage', { code });
  assert.deepEqual(body, { ok: true, findings: [] });
});

test('check_usage finds raw values and classes outside the theme, with suggestions', async () => {
  const client = await connect();
  const muted = real.tokens.tokens['color.text.muted'].modes.light.value;
  const code = [
    '<div className="p-[13px] bg-blue-500 text-sm border-2 bg-raised/50 z-13">',
    `  <p style={{ color: "${muted}", padding: "8px", zIndex: 10, fontSize: 14 }}>Hi</p>`,
    '</div>',
    '.box { transition: opacity 120ms cubic-bezier(0.2, 0, 0, 1); color: var(--squilp-color-blue-500); }',
  ].join('\n');
  const { body } = await call(client, 'check_usage', { code });
  assert.equal(body.ok, false);
  const found = Object.fromEntries(body.findings.map((finding) => [finding.found, finding]));
  for (const name of ['p-[13px]', 'bg-blue-500', 'text-sm', 'border-2', 'bg-raised/50', 'z-13', muted, '8px', 'zIndex: 10', 'fontSize', '120ms', 'cubic-bezier(0.2, 0, 0, 1)', '--squilp-color-blue-500']) {
    assert.ok(found[name], `reports ${name}`);
  }
  assert.equal(found['p-[13px]'].line, 1);
  assert.equal(found[muted].line, 2);
  assert.ok(found[muted].suggestions.includes('color.text.muted'));
  assert.ok(found['8px'].suggestions.every((name) => /^(space|size|radius|border)\./.test(name)), 'sizes suggest sizes');
  assert.ok(found['bg-blue-500'].suggestions.includes('bg-raised'));
  assert.match(found['text-sm'].suggestions[0], /^text-(display|heading)/, 'text styles first');
  assert.equal(body.findings.filter((finding) => finding.found.includes('13px')).length, 1, 'a bracket value is reported once');
});

test('check_usage keeps the same Tailwind restrictions as the repo lint rules (0030)', async () => {
  const lint = await readFile(new URL('../../lint/tailwind.js', import.meta.url), 'utf8');
  const check = await readFile(new URL('dist/check.js', import.meta.url), 'utf8');
  const lintMessages = [...lint.matchAll(/message: '([^']+)'/g)].map(([, message]) => message);
  assert.ok(lintMessages.length > 0);
  for (const message of lintMessages) assert.ok(check.includes(message), message);
  for (const list of ['numeric', 'fractions']) {
    const words = [...lint.match(new RegExp(`const ${list} = \\[([^\\]]+(?:\\][^\\]]*)*?)\\]\\.join`))[1].matchAll(/'([^']+)'/g)].map(([, word]) => word);
    for (const word of words) assert.ok(check.includes(word), `${list}: ${word}`);
  }
});

test('check_usage finds Squilp components that do not exist', async () => {
  const client = await connect();
  const code = [
    "import { SampleAction, SampleFeild as Field, useColors } from '@squilp/react';",
    "import { Thing } from './thing';",
    'export const Form = () => (',
    '  <form>',
    '    <Field label="Team" />',
    '    <SampleAction>Save</SampleAction>',
    '    <Thing />',
    '  </form>',
    ');',
  ].join('\n');
  const { body } = await call(client, 'check_usage', { code });
  assert.deepEqual(body.findings.map(({ found, line }) => [found, line]), [['SampleFeild', 5]]);
  assert.deepEqual(body.findings[0].suggestions, ['SampleField']);
});
