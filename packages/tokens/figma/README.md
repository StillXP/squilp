# Figma sync

Brings the token sources into the Figma library's variables and styles at release time (decision records 0046 and 0049). Code is the source of truth: never edit these variables or styles in Figma by hand.

## What it uses

- **Figma Console MCP**, pinned to 2.5.1, in Local mode with the Desktop Bridge plugin open in the target file. It imports the variables: the Primitives, Color, Typography and Dimensions collections, their modes, aliases and scopes.
- **The official Figma MCP**, which runs `dist/figma/figma-script.js` unchanged. The script does what the import cannot: it hides Primitives from publishing, offers primitives and the grid column counts in no picker (0041, 0049), creates or updates the 17 text styles bound to the type scale (0044), the 3 elevation effect styles, and the 3 column grid styles bound to the grid variables (0049).

Two configs name the target file (0050):

- `tokens.config.json`, committed, points at the draft file: a sandbox for trying a sync change before it reaches the library.
- `tokens.config.local.json`, not committed, points at the library file, whose key stays out of this public repo (0029). Copy `tokens.config.json`, set `figmaFile` to the library's key and keep the name: git ignores `*.local.json`.

Use the draft config while changing the sync, and the local config for a release. In Console MCP, pin the target with `figma_navigate` and `lock: true` when both files are open.

## Steps

1. **Build** the sync files: `pnpm --filter @squilp/tokens figma`. This writes `dist/figma/import.json`, `text-styles.json`, `effect-styles.json`, `grid-styles.json` and `figma-script.js`.
2. **Dry run** the import with Console MCP: `figma_import_tokens` with `configPath` set to the config for the target file, `format: "dtcg"` and `dryRun: true`. Check that the result names the right file.
3. **Review** with the owner: save the dry-run result as `dist/figma/dry-run.json`, run `node figma/review.js dist/figma/dry-run.json` (add `--config` with the local config for the library) and open `dist/figma/review.html`. Console MCP lists at most 20 creates; when it cuts the list, save the result of `figma_get_variables` (format `summary`, `includePublished: false`) and add `--figma <that file>`, and the page lists every create. It keeps the incomplete warning if its count differs from the dry run's. The page puts deletes first, with likely renames paired up, then shows updates as before and after values per mode (colors as swatches, references resolved, primitive changes with the semantic tokens they reach), then creates. Rounding-only differences are folded away. Don't approve from a page that says the dry run is incomplete. The page only shows; the owner approves in the conversation.
4. **Apply** with `strategy: "merge"`. Use `"replace"` only when the owner has approved the listed deletes; Console MCP asks to confirm them too.
5. **Reopen the file in Figma Desktop.** Until it is reopened, the official MCP works from a copy without the import's changes.
6. **Run the Figma script** through the official Figma MCP (`use_figma`), unchanged. Its result lists the text, effect and grid styles created and updated, and any styles in Figma that are not in the tokens.
7. **Check for drift:** run the dry run again, save its result as JSON, and run `node figma/drift.js <result.json>`. It passes when nothing differs except float rounding of under 0.001.
8. **Update the snapshot** (library syncs only, 0051): export the variables with Console MCP `figma_export_tokens` (`format: "dtcg"`, `dtcgDialect: "2025"`, `sizeUnit: "px"`, the local config, `outputPath` outside the repo), save the Figma script's result from step 6 as JSON, and run `node figma/snapshot.js write <export.json> <result.json>`. Commit `figma/snapshot.json` with the token change. It holds no file key or variable IDs.

## The drift check in CI

CI cannot read the library: Figma's variables API needs an Enterprise plan. `node figma/snapshot.js check` compares `snapshot.json`, the library as of its last sync, with the token sources. On a pull request a difference is a notice: the tokens changed and the library has not been synced yet. On the release pull request it fails, so a release waits for the sync. Hand edits in Figma between syncs are caught by the next sync's dry run, not by CI. The export leaves out empty and default scopes alike, so the check compares scopes only where the tokens set them; the Figma script's result shows the primitives and column counts it cleared.

Never use `figma_execute`, and never write variables or styles freehand.

## Known limits

- Figma stores numbers as 32-bit floats, so fractional values such as letter spacing always show in the dry run. The drift check allows for this.
- The same goes for a color's alpha: the dry run and the export show it as the last byte of an 8-digit hex, so 0.7 shows as `B2`. The drift and snapshot checks round a token's alpha the same way before comparing.
- The import reads an empty scope list as every scope, so primitives get theirs from the Figma script.
- A renamed token shows in the dry run as a delete and a create, never as a rename, and the import makes a new variable: layers bound to the old one lose their link. The review page pairs these up so they get a close look.
- Composite tokens cannot be Figma variables, which is why text styles are groups of scale references (0044) and elevation shadows are effect styles (0049).
- A layout grid built by hand offers no variables for its column count: the counts reach frames only through the `layout/…` grid styles.
- Motion and layering are not in Figma: prototype animations and stacking order cannot take variables (0049).
- Reopening the file to run the script closes the Desktop Bridge plugin. Open it again before the drift check.
