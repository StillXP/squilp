# 0074: Code Connect templates are generated from the metadata

Status: Accepted · Date: 2026-12-10

## Context

The owner wants Code Connect in place before the primitives reach Beta, so that Dev Mode and the Figma MCP show Squilp's React code for an instance. 0023 chose Code Connect for React on the Professional plan, and 0032 left the Figma link for phase 3 to decide, because 0029 keeps the library's link out of the public repo.

Trying it showed three things. The official Figma MCP refuses Code Connect mappings on Professional plans. The Code Connect CLI accepts them. And Professional's one active library was still Lock In's, until the owner switched it to Squilp in Figma's Code Connect settings.

## Options considered

How the mappings are made:

- Generated from the metadata, like the page scripts (0072): first through the Figma MCP, then, once it refused the plan, through the Code Connect CLI.
- Hand-written `.figma.tsx` files published with the CLI.
- Simple mappings without prop templates.

## Decision

- **Generated templates, published with the Code Connect CLI.** `packages/core/figma/code-connect.js` writes a parserless template for Text, Heading, Icon, Stack and each `Icons/<name>` set into the ignored `figma/dist/code-connect/`, from the metadata and the value lists. `pnpm --filter @squilp/core figma:connect` writes them and publishes them. `@figma/code-connect` is a pinned dev dependency of `@squilp/core`.
- **The library key stays out of the repo.** Templates name a placeholder, and the `figma.config.json` written beside them replaces it with the key from `tokens.config.local.json` (0050). The component sets' node IDs are committed in `figma/library-nodes.json`: they mean nothing without the key.
- **The token stays local.** The CLI reads a personal access token from the repository's ignored `.env` file. Publishing is a local step after the page scripts, not a CI job, for now.
- **Icon** reads the swapped glyph's own template, which gives its name and `filled`. **Heading** has no level in Figma, so the template picks the level whose default size matches and adds `size` only for display.
- A test checks that every Figma property in the Props tables is read by a template, that every node ID has a template, that no template holds the key, and renders the snippets for sample instances.

## Consequences

- Code Connect counts towards Beta for components with a Figma component.
- A new component adds a template to `code-connect.js` and its set's ID to `library-nodes.json`.
- Professional keeps one active library and one framework: Squilp and React. Lock In's connections are deactivated.
- 0023's assumption that the Figma MCP could save mappings on Professional was wrong: only the CLI and Code Connect UI can. The rest of 0023 stands.
- An instance nested two slots deep shows Figma's generated markup, not its snippet.
