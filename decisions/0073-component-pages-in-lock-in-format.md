# 0073: Component pages use Lock In's page format

Status: Accepted · Date: 2026-12-10

## Context

The first primitive pages (0072) put Docs, the component, Props and Prototype in one row, on plain frames. Their Props frame had three columns: the code prop, its Figma stand-in and where they differ. The audit marked Lock In's Figma library Rework and kept its page structure (0029). It also named Lock In's "Where Figma and code differ" table, with the variant matrix and a prototype, as a practice to keep. Lock In's Button page shows that format. Its Docs are a card with Do, Don't and Accessibility boxes and an import block. Its Props table gives types, defaults and a status for each prop, and tints the rows that differ.

The Icon script was close to the Figma MCP's 50,000 characters, and a fuller page would push it over.

## Options considered

- When: now, with five pages built, or after more components.
- Props: Lock In's full table, or the current three columns with a status added.
- Layout: Lock In's grid, or one row from left to right.
- Icon: split into a script for the glyph sets and one for the component, or keep one script and shorten the code.

## Decision

- **Now**, before more components get pages.
- **Docs** is a white card with a border: an overline with the category, version and status, the title, the summary, then "When to use", "When not to use" and "Accessibility" cards on the success, danger and info subtle backgrounds, and an import block for `@squilp/react` and `@squilp/react-native`. Prototype and Grid's Layout frame use the same card.
- **Props** is Lock In's table. Its columns are the code prop, the Figma property, the code type and default, the Figma type and default, a status (Aligned, Differs, Code only or Figma only) and notes. Above it, a "Where Figma and code differ" box lists the props by status. Rows that differ are tinted with the warning subtle background, and rows on one side only with info subtle. The code type comes from the metadata. The Figma type is read from the component set as the script runs, so it cannot drift. Each row's status and notes are in `figmaProps`, which the test checks against the metadata.
- **Layout** follows Lock In: Docs at the top left, the component set and any sections under it, Prototype under those, and Props to the right.
- **Icon is split into two scripts.** `Icons.js` builds the `Icons/<name>` sets, and `Icon.js` builds the wrapper and its frames on the same page. The run order becomes Grid, Text, Heading, Icons, Icon, Stack, which changes 0072's.
- **Each script holds only the code its page uses.** Blocks of `inFigma` marked `// #kinds` go only into the scripts of those kinds.

## Consequences

- Every page uses only Squilp variables and text styles: no Lock In colors or names.
- The scripts are 18,000 to 31,000 characters, so there is room for more icons and more components.
- A new component's page needs a `figmaProps` row for each prop, with a status and notes, as well as its builder block in `inFigma`.
- Lock In's Figma-only status is supported, but no primitive has a Figma-only property yet.
