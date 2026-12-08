# @squilp/mcp-server

A read-only MCP server that serves Squilp's tokens (with Tailwind class names) and component metadata to AI agents (decisions 0009, 0010 and 0063). It reads the installed `@squilp/tokens` and `@squilp/core`, so it always answers for that release.

## What it serves

| Kind | Name | Contents |
| --- | --- | --- |
| Resource | `squilp://tokens` | Every token: CSS variable, Tailwind classes, value per color mode, alias chain |
| Resource | `squilp://tokens/{category}` | The tokens in one category, such as `color` or `space` |
| Resource | `squilp://components` | Every component's name, code, category, status and summary |
| Resource | `squilp://components/{code}` | One component's full metadata |
| Tool | `search_components` | Finds components by keyword |
| Tool | `get_component` | One component's metadata, by code or name |
| Tool | `get_tokens` | Tokens by category, and in one color mode if given |

Nothing it offers can change anything: every change goes through a pull request.

## Running it locally

Build the workspace, then point an MCP client at the stdio entry point. For Claude Code:

```sh
pnpm build
claude mcp add squilp -- node packages/mcp-server/dist/bin.js
```

To try it by hand, use MCP Inspector:

```sh
npx @modelcontextprotocol/inspector node packages/mcp-server/dist/bin.js
```
