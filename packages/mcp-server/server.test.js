import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { createServer, loadData, searchComponents } from './dist/index.js';

// Made-up components, so the samples never stand in for real metadata.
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
  SampleAction: sample('Sample action', 'SampleAction', 'Actions', 'Starts an action.', 'Submitting a form'),
  SampleActionGroup: sample('Sample action group', 'SampleActionGroup', 'Actions', 'Groups related actions.', 'Several choices'),
  SampleField: sample('Sample field', 'SampleField', 'Inputs', 'Takes typed text.', 'Entering a team name'),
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
  assert.deepEqual(tools.map(({ name }) => name).sort(), ['get_component', 'get_tokens', 'search_components']);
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
  assert.deepEqual((await call(client, 'get_component', { name: 'SampleField' })).body, components.SampleField);
  assert.deepEqual((await call(client, 'get_component', { name: 'sample field' })).body, components.SampleField);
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
  assert.deepEqual((await read(client, 'squilp://components')).map(({ code }) => code), Object.keys(components));
  assert.deepEqual(await read(client, 'squilp://components/SampleAction'), components.SampleAction);
});

test('a resource that does not exist is an error', async () => {
  const client = await connect();
  await assert.rejects(client.readResource({ uri: 'squilp://components/Nothing' }), /no component "Nothing"/);
  await assert.rejects(client.readResource({ uri: 'squilp://tokens/colour' }), /no token category "colour"/);
});
