# 0046: Figma Console MCP syncs the variables

Status: Accepted · Date: 2026-12-05

## Context

0023 planned token sync as one script run through the official Figma MCP. Figma Console MCP 2.0 (southleft) has since added a DTCG import with a dry run, merge and replace strategies, and a diff against the live file, all through a Desktop Bridge plugin that works on a Professional plan. The owner chose to trial it for token sync, in Local mode at a pinned version, on a draft file. Gate 2 now needs a passing drift check.

The trial imported the Primitives, Color and Typography collections into the draft file, with three color modes, aliases and scopes, and checked the result with a dry run. The import cannot set some things: hiding a collection from publishing, empty scopes, and text styles.

## Options considered

- The official Figma MCP for everything, as 0023 planned: one script writes the variables and styles. Full control, but the script has to diff, alias and delete safely itself, and there is no dry run.
- Figma Console MCP for everything, using `figma_execute` for what the import cannot do. One tool, but freehand plugin code breaks 0023's rule that agents run a saved script unchanged.
- Figma Console MCP imports the variables; the official Figma MCP runs one generated script for the rest. Two tools, each doing the part it does reliably.

## Decision

- **Variables:** Figma Console MCP, pinned to 2.5.1 and in Local mode, imports `dist/figma/import.json`, which `packages/tokens/figma/import.js` builds from the token sources. Always a dry run first, reviewed by the owner on a page that `packages/tokens/figma/review.js` generates from the result (`dist/figma/review.html`: swatches, before and after values per mode, likely renames). Approval stays in the conversation. Merge by default; replace only after the owner approves the deletes.
- **The rest:** the official Figma MCP runs `dist/figma/figma-script.js` unchanged. The script is generated from the tokens and hides Primitives from publishing, gives primitives no scopes (0041), and creates or updates the text styles, bound to the type scale (0044).
- **Scopes:** each variable is offered only in its own picker: background colors for fills, text colors for text, border colors for strokes, and each type variable for its own text property.
- **Drift check:** a dry run after the sync, checked by `packages/tokens/figma/drift.js`. It passes when nothing differs except float rounding of under 0.001, because Figma stores numbers as 32-bit floats.
- **Where it lives:** `packages/tokens/figma/`, beside the sources it reads, tested with the package. The procedure is in its README.
- **Never** `figma_execute`, and never variables or styles written freehand.

The token sync part of 0023 is superseded. The rest of 0023 stands: Professional plan, Code Connect for React.

## Consequences

- The drift check reads the live file through the Desktop Bridge instead of a variables export saved to the repo. Sync and the drift check still need an agent and Figma Desktop, so neither is a CI job.
- After the import, the file has to be reopened in Figma Desktop before the official MCP sees the changes. The procedure includes this step.
- Two MCP servers have to be set up for a sync. Console MCP's version is pinned and moves only with a reviewed upgrade.
- Two Console MCP limits are worth reporting upstream: exact float comparison in the dry run, and an empty scope list read as every scope.
- `tokens.config.json` points at the draft file until the library file exists.
