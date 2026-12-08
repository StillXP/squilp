# 0063: The MCP server skeleton

Status: Accepted · Date: 2026-12-08

## Context

Phase 3 ships a first version of the MCP server: token and component resources, with search and get tools. 0009 and 0010 say what it serves and that it is read-only, and 0032 says component metadata comes from `@squilp/core/metadata.json`. Nothing said how the server speaks MCP, where it gets resolved tokens, or how search works. The plan asks for tokens with modes and alias chains resolved and with their Tailwind class names, but the tokens package only built CSS, a Tailwind theme and a React Native theme.

## Options considered

- Protocol: the official TypeScript SDK, `@modelcontextprotocol/sdk`, with zod for tool input schemas; a hand-rolled JSON-RPC loop with no dependencies; or Vercel's `mcp-handler`, which is built for a hosted HTTP endpoint.
- Tokens: a new resolved `tokens.json` from the tokens build; resolving the DTCG source inside the server; or reading values back out of `tokens.css`.
- Search: plain keyword matching, or the MiniSearch package for fuzzy matching.
- Node types for the server's TypeScript: `@types/node` as a dev dependency, or avoiding Node APIs with JSON import attributes and a generated version file.

## Decision

- **Protocol:** `@modelcontextprotocol/sdk` 1.32.2 and zod 4.6.7, pinned, as dependencies of `@squilp/mcp-server`. `@types/node` 24.19.4 is a dev dependency, for the Node 24 line that `engines` requires.
- **Tokens:** the tokens build also writes `dist/tokens.json`, exported as `@squilp/tokens/tokens.json`. It lists every token that tokens.css sets, and each text style, with its type, category, description, CSS variable, Tailwind classes, value and alias chain. A semantic color has a value and an alias chain for each color mode in place of one value. Primitives stay out (0041) and appear only at the end of alias chains. The Tailwind classes come from the same namespace table as the Tailwind theme. No token name or value changes.
- **Search:** plain keyword matching. Every word of the query must appear in the component's name, code, category, summary or usage; name matches rank first.
- **Server:** resources `squilp://tokens`, `squilp://tokens/{category}`, `squilp://components` and `squilp://components/{code}`; tools `search_components`, `get_component` and `get_tokens` (by category and color mode), each marked read-only. It reads the installed `@squilp/tokens` and `@squilp/core` and reports its own package version. It runs locally over stdio as `squilp-mcp`.

## Consequences

- The SDK's HTTP transport can serve the hosted endpoint in phase 5, so that step needs no new protocol code.
- zod sits beside Ajv (0032): zod checks tool inputs and Ajv checks metadata files. They do not overlap.
- The server never resolves a token itself, so its values cannot drift from the CSS and React Native output. A test compiles every listed Tailwind class against the theme.
- There are no components yet, so the component resources and tools return empty lists until the first one lands. The tests use made-up components.
- React Native names and per-platform values are not in tokens.json yet; `get_tokens` serves the web values. `resolve_token`, `check_usage`, prompts and the icon list wait for later versions.
- `@squilp/tokens` gets a patch release (0025). This change keeps `@squilp/mcp-server` private. Publishing it at the shared version (0055) is a separate step.
