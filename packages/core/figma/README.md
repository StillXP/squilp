# Figma components

Builds the component pages of the Figma library from `@squilp/core` (decision record 0072). Code is the source of truth: never edit these components or their Docs, Props and Prototype frames by hand. A script rebuilds them on its next run.

Today it builds the primitives: Grid, Text, Heading, Icon and Stack.

## What it uses

- The component metadata (`metadata/components/*.json`), the icon map and Material Symbols paths (`icons/`), and the value lists in the built package (`dist/index.js`).
- The variables and text styles from the token sync (`packages/tokens/figma`). Run the token sync first: a script stops if a variable or style it binds is missing.
- **The official Figma MCP**, which runs each script unchanged through `use_figma`.

## Steps

1. **Build** the package and the scripts: `pnpm turbo run build --filter=@squilp/core`, then `pnpm --filter @squilp/core figma`. This writes `figma/dist/<Page>.js`, one script per page.
2. **Run the scripts** through the official Figma MCP, unchanged, in this order: Grid, Text, Heading, Icon, Stack. Stack's samples use Text, Heading and Icon, so their pages come first. Try a change on the draft file before the library.
3. **Check the result.** Each script returns the components and frames it created, updated and removed, and the component's properties. Take a screenshot of the component set and the Prototype frame.

## What each page holds

Every page has a Docs frame, the component, a Props frame and a Prototype frame, left to right (0029). Docs and Props come from the metadata, and Props puts each code prop next to its Figma property and says where they differ (`figmaProps` in `components.js`).

| Page | Component | Properties |
|---|---|---|
| Grid | None, Figma cannot follow a frame's own width. A Layout frame explains how to build one from a frame and the `layout/…` grid styles. | |
| Text | Text, 9 variants | `variant`, `children` (text) |
| Heading | Heading, 6 variants | `size`, `children` (text) |
| Icon | Icon, 4 variants, plus one `Icons/<name>` set per icon in an Icons section | `size`, `name` (instance swap), and `filled` on the nested icon |
| Stack | Stack, 11 variants | `direction`, `gap`, `children` (slot) |

## Updating

A script updates a component set in place: it keeps the set and its variants and reuses their layers, so instances in other files keep their link and overrides. It removes a variant the code no longer has. The Docs, Props and Prototype frames are rebuilt each time.

## The data check

A script holds its data, the docs text and icon paths, as `PAGE`, with checksums as `CHECK`. Before it changes anything it checks the data, and stops with the part that changed, such as `icon search`, if a character differs. A wrong digit in a path would otherwise draw a wrong icon without an error. The code is not checked: Figma reprints a script before running it.

## Known limits

- The Figma MCP takes scripts up to 50,000 characters. Icon's is about 48,000, because of the paths; the test fails above the limit. A few more icons will need the Icon page split into two scripts.
- The agent sends each script as text, so a long script can arrive with a typo. The data check catches it, and the run is repeated.
- Stack's align, justify and wrap are the slot's auto layout settings, not properties, to keep the set at 11 variants. They reset when an instance's direction or gap changes.
- A slot cannot use grid auto layout, which is one reason Grid has no component.
- Heading's level and Text's `as` are not in Figma: they change nothing you can see.
- Color is the text or glyph layer's fill variable, not a property.
- The Icon page's update path has been tested only on Text, Heading and Stack. Icon's first run was clean; check its result on the next run.
