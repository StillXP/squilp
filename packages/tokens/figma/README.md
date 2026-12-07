# Figma sync

Brings the token sources into the Figma library's variables and text styles at release time (decision record 0046). Code is the source of truth: never edit these variables or styles in Figma by hand.

## What it uses

- **Figma Console MCP**, pinned to 2.5.1, in Local mode with the Desktop Bridge plugin open in the target file. It imports the variables: the Primitives, Color and Typography collections, their modes, aliases and scopes.
- **The official Figma MCP**, which runs `dist/figma/figma-script.js` unchanged. The script does what the import cannot: it hides Primitives from publishing, offers primitives in no picker (0041), and creates or updates the 15 text styles, bound to the type scale (0044).

`tokens.config.json` names the target file. It points at the draft file until the library file exists.

## Steps

1. **Build** the sync files: `pnpm --filter @squilp/tokens figma`. This writes `dist/figma/import.json`, `text-styles.json` and `figma-script.js`.
2. **Dry run** the import with Console MCP: `figma_import_tokens` with `configPath` set to this folder's `tokens.config.json`, `format: "dtcg"` and `dryRun: true`. Check that the result names the right file.
3. **Review** the creates, updates and deletes with the owner.
4. **Apply** with `strategy: "merge"`. Use `"replace"` only when the owner has approved the listed deletes; Console MCP asks to confirm them too.
5. **Reopen the file in Figma Desktop.** Until it is reopened, the official MCP works from a copy without the import's changes.
6. **Run the Figma script** through the official Figma MCP (`use_figma`), unchanged. Its result lists the styles created and updated, and any styles in Figma that are not in the tokens.
7. **Check for drift:** run the dry run again, save its result as JSON, and run `node figma/drift.js <result.json>`. It passes when nothing differs except float rounding of under 0.001.

Never use `figma_execute`, and never write variables or styles freehand.

## Known limits

- Figma stores numbers as 32-bit floats, so fractional values such as letter spacing always show in the dry run. The drift check allows for this.
- The import reads an empty scope list as every scope, so primitives get theirs from the Figma script.
- Composite tokens cannot be Figma variables, which is why text styles are groups of scale references (0044).
