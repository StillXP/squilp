import { McpServer, ResourceTemplate } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { Component, Data, Token } from './data.js';
import { checkUsage } from './check.js';
import { resolve, similarTokens } from './resolve.js';
import { searchComponents } from './search.js';

// The Squilp MCP server: read-only (0010). It serves tokens and component
// metadata as resources, with tools to search and get them (0009, 0063).

const json = (value: unknown) => JSON.stringify(value, null, 2);
const text = (value: unknown) => ({ content: [{ type: 'text' as const, text: json(value) }] });
const failure = (message: string) => ({ content: [{ type: 'text' as const, text: message }], isError: true });
const readOnly = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };

// The short form an agent sees in a list, before it asks for one component.
const brief = ({ name, code, category, status, summary }: Component) => ({ name, code, category, status, summary });

// A color token for one mode reads like any other token: one value and its aliases.
function inMode(token: Token, mode: string | undefined): Token {
  if (!mode || !token.modes) return token;
  const { modes, ...rest } = token;
  return { ...rest, ...modes[mode] };
}

export function createServer(data: Data): McpServer {
  const server = new McpServer({ name: 'squilp', title: 'Squilp design system', version: data.version });
  const components = Object.values(data.components);
  // The metadata is keyed by file name, such as icon-button; agents use the code name.
  const byCode = Object.fromEntries(components.map((component) => [component.code, component]));
  const categories = [...new Set(Object.values(data.tokens.tokens).map((token) => token.category))];
  const tokensIn = (category: string | undefined) =>
    Object.fromEntries(Object.entries(data.tokens.tokens).filter(([, token]) => !category || token.category === category));
  // By code, such as IconButton, or by name in any case, such as icon button.
  const find = (name: string) =>
    byCode[name.trim()] ?? components.find((component) => component.name.toLowerCase() === name.trim().toLowerCase());

  server.registerResource(
    'tokens',
    'squilp://tokens',
    {
      title: 'Tokens',
      description: 'Every Squilp token an app or component may use, with its CSS variable, Tailwind classes, value per color mode and alias chain.',
      mimeType: 'application/json',
    },
    (uri) => ({ contents: [{ uri: uri.href, mimeType: 'application/json', text: json(data.tokens) }] }),
  );

  server.registerResource(
    'token-category',
    new ResourceTemplate('squilp://tokens/{category}', {
      list: () => ({
        resources: categories.map((category) => ({ uri: `squilp://tokens/${category}`, name: `${category} tokens`, mimeType: 'application/json' })),
      }),
      complete: { category: (value) => categories.filter((category) => category.startsWith(value)) },
    }),
    { title: 'Tokens in one category', description: 'The tokens in one category, such as color or space.', mimeType: 'application/json' },
    (uri, { category }) => {
      const name = String(category);
      if (!categories.includes(name)) throw new Error(`There is no token category "${name}". Categories: ${categories.join(', ')}`);
      return { contents: [{ uri: uri.href, mimeType: 'application/json', text: json({ modes: data.tokens.modes, tokens: tokensIn(name) }) }] };
    },
  );

  server.registerResource(
    'components',
    'squilp://components',
    { title: 'Components', description: 'Every Squilp component, with its category, status and summary.', mimeType: 'application/json' },
    (uri) => ({ contents: [{ uri: uri.href, mimeType: 'application/json', text: json(components.map(brief)) }] }),
  );

  server.registerResource(
    'component',
    new ResourceTemplate('squilp://components/{code}', {
      list: () => ({
        resources: components.map((component) => ({
          uri: `squilp://components/${component.code}`,
          name: component.name,
          description: component.summary,
          mimeType: 'application/json',
        })),
      }),
      complete: { code: (value) => components.map(({ code }) => code).filter((code) => code.startsWith(value)) },
    }),
    { title: 'Component', description: 'One component’s full metadata: platforms, usage, API, tokens and accessibility.', mimeType: 'application/json' },
    (uri, { code }) => {
      const component = byCode[String(code)];
      if (!component) throw new Error(`There is no component "${String(code)}"`);
      return { contents: [{ uri: uri.href, mimeType: 'application/json', text: json(component) }] };
    },
  );

  server.registerTool(
    'search_components',
    {
      title: 'Search components',
      description:
        'Finds Squilp components by keyword, such as "button" or "pick a date". Every word must match the name, category, summary or usage. Use get_component for the full metadata of one.',
      inputSchema: { query: z.string().trim().min(1).describe('Words to search for') },
      annotations: readOnly,
    },
    ({ query }) => text(searchComponents(components, query).map(brief)),
  );

  server.registerTool(
    'get_component',
    {
      title: 'Get component',
      description:
        'Returns one Squilp component’s full metadata: status, platforms, when to use it and when not, props, tokens and accessibility. Only use components this server knows: never invent one.',
      inputSchema: { name: z.string().trim().min(1).describe('The component’s code name, such as IconButton, or its name, such as icon button') },
      annotations: readOnly,
    },
    ({ name }) => {
      const component = find(name);
      if (component) return text(component);
      const similar = searchComponents(components, name).map(({ code }) => code);
      const hint = similar.length > 0 ? ` Similar: ${similar.join(', ')}.` : ' Use search_components to find one.';
      return failure(`Squilp has no component "${name}".${hint}`);
    },
  );

  server.registerTool(
    'get_tokens',
    {
      title: 'Get tokens',
      description:
        'Returns Squilp tokens with their CSS variable, Tailwind classes, value and alias chain. Filter by category; give a color mode to get one value per color instead of one per mode. Use these in place of raw colors, sizes and durations.',
      inputSchema: {
        category: z.enum(categories as [string, ...string[]]).optional().describe('A token category, such as color or space'),
        mode: z.enum(data.tokens.modes as [string, ...string[]]).optional().describe('A color mode. The first one is the default'),
      },
      annotations: readOnly,
    },
    ({ category, mode }) => {
      const tokens = Object.fromEntries(Object.entries(tokensIn(category)).map(([name, token]) => [name, inMode(token, mode)]));
      return text({ modes: data.tokens.modes, tokens });
    },
  );

  server.registerTool(
    'resolve_token',
    {
      title: 'Resolve token',
      description:
        'Finds the Squilp token behind a token name (color.text.muted), a CSS variable (--squilp-color-text-muted), a Tailwind class (text-muted, hover:px-stack-sm) or a raw value (#696969, 8px, 120ms). Returns each match with its CSS variable, Tailwind classes, value and alias chain. Give a color mode to get one value per color.',
      inputSchema: {
        query: z.string().trim().min(1).describe('A token name, CSS variable, Tailwind class or raw value'),
        mode: z.enum(data.tokens.modes as [string, ...string[]]).optional().describe('A color mode. The first one is the default'),
      },
      annotations: readOnly,
    },
    ({ query, mode }) => {
      const found = resolve(data.tokens, query);
      if (found) {
        const tokens = Object.fromEntries(found.names.map((name) => [name, inMode(data.tokens.tokens[name], mode)]));
        return text({ query, matchedBy: found.matchedBy, tokens });
      }
      const similar = similarTokens(data.tokens, query);
      const hint = similar.length > 0 ? ` Similar: ${similar.join(', ')}.` : ' Use get_tokens to list them.';
      return failure(`No Squilp token matches "${query}".${hint}`);
    },
  );

  server.registerTool(
    'check_usage',
    {
      title: 'Check usage',
      description:
        'Checks web code (CSS, CSS Modules, or JSX with Tailwind classes and style objects) for raw colors, sizes, durations, easing, layers and opacity, font properties, unknown or primitive Squilp variables,, Tailwind classes outside Squilp’s theme, including bracket values, and components imported from @squilp/react or @squilp/react-native that do not exist. Each finding has its line, what was found, the problem and, where it can tell, the tokens or classes to use. A quick check: the repo’s lint rules stay the gate.',
      inputSchema: { code: z.string().min(1).max(200_000).describe('The code to check') },
      annotations: readOnly,
    },
    ({ code }) => {
      const findings = checkUsage(data.tokens, code, data.components);
      return text({ ok: findings.length === 0, findings });
    },
  );

  return server;
}
