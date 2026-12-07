# Figma sync

Brings the token sources into the Figma library's variables and text styles at release time (decision record 0046). Code is the source of truth: never edit these variables or styles in Figma by hand.

## What it uses

- **Figma Console MCP**, pinned to 2.5.1, in Local mode with the Desktop Bridge plugin open in the target file. It imports the variables: the Primitives, Color and Typography collections, their modes, aliases and scopes.
- **The official Figma MCP**, which runs `dist/figma/figma-script.js` unchanged. The script does what the import cannot: it hides Primitives from publishing, offers primitives in no picker (0041), and creates or updates the 15 text styles, bound to the type scale (0044).

`tokens.config.json` names the target file. It points at the draft file until the library file exists.

## Steps

1. **Build** the sync files: `pnpm --filter @squilp/tokens figma`. This writes `dist/figma/import.json`, `text-styles.json` and `figma-script.js`.
2. **Dry run** the import with Console MCP: `figma_import_tokens` with `configPath` set to this folder's `tokens.config.json`, `format: "dtcg"` and `dryRun: true`. Check that the result names the right file.
3. **Review** with the owner: save the dry-run result as `dist/figma/dry-run.json`, run `node figma/review.js dist/figma/dry-run.json` and open `dist/figma/review.html`. The page puts deletes first, with likely renames paired up, then shows updates as before and after values per mode (colors as swatches, references resolved, primitive changes with the semantic tokens they reach), then creates. Rounding-only differences are folded away. Don't approve from a page that says the dry run is incomplete. The page only shows; the owner approves in the conversation.
4. **Apply** with `strategy: "merge"`. Use `"replace"` only when the owner has approved the listed deletes; Console MCP asks to confirm them too.
5. **Reopen the file in Figma Desktop.** Until it is reopened, the official MCP works from a copy without the import's changes.
6. **Run the Figma script** through the official Figma MCP (`use_figma`), unchanged. Its result lists the styles created and updated, and any styles in Figma that are not in the tokens.
7. **Check for drift:** run the dry run again, save its result as JSON, and run `node figma/drift.js <result.json>`. It passes when nothing differs except float rounding of under 0.001.

Never use `figma_execute`, and never write variables or styles freehand.

## Known limits

- Figma stores numbers as 32-bit floats, so fractional values such as letter spacing always show in the dry run. The drift check allows for this.
- The import reads an empty scope list as every scope, so primitives get theirs from the Figma script.
- A renamed token shows in the dry run as a delete and a create, never as a rename, and the import makes a new variable: layers bound to the old one lose their link. The review page pairs these up so they get a close look.
- Composite tokens cannot be Figma variables, which is why text styles are groups of scale references (0044).
