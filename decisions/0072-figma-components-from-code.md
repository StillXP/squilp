# 0072: Figma components are generated from code

Status: Accepted · Date: 2026-12-10

## Context

Roadmap row 46 puts the primitives, Text, Heading, Icon, Stack and Grid, in the Figma library as well as in code. 0029 sets the library's structure: a page per component with Docs, the component, Props and Prototype. 0046 has the token sync run a generated script through the official Figma MCP for what the variable import cannot do. The components need the same: built from the code, so the two cannot drift, and repeatable for every component after these.

Figma's slots let a component take any content, which a layout component like Stack needs.

## Options considered

How the components are built:

- A generated script per page, run unchanged through the official Figma MCP, as the token sync does.
- Built by an agent in Figma by hand, from the metadata.
- Built by the owner in Figma.

How each primitive maps to Figma:

- Stack: direction and gap as variants with a `children` slot (11 variants); all five props as variants (hundreds); or no component, as for Grid.
- Icon: an instance-swap `name` over one set per icon; or a variant per icon.
- Text and Heading: one variant per text style; or variants for color and Heading's level as well.
- Grid: a component; or a guide to building a grid from a frame and the layout grid styles.

## Decision

- **A generated script per page.** `packages/core/figma/components.js` writes `figma/dist/<Page>.js` from the metadata, the icon map and the value lists in `@squilp/core`. An agent runs each one unchanged through the official Figma MCP, in the order Grid, Text, Heading, Icon, Stack. A script binds every value to the variables and text styles the token sync made and stops if one is missing.
- **Scripts update in place.** A rerun keeps the component set, its variants and their layers, so instances keep their link and overrides. The Docs, Props and Prototype frames are rebuilt.
- **A data check.** Each script carries checksums of its data and stops before changing anything if the data that arrived differs, naming the part. The code is not checked, because Figma reprints a script before it runs.
- **Stack** has `direction` and `gap` as variants and a `children` slot. align, justify and wrap are the slot's auto layout settings, and Props says they reset when direction or gap changes.
- **Icon** is a wrapper with `size` variants, bound to the `size/icon/*` variables, and an instance-swap `name` property over one `Icons/<name>` set per icon. `filled` is a variant of each icon set, shown on the wrapper through the nested instance, because a `filled` variant on the wrapper stops working after a swap.
- **Text and Heading** have one variant per text style, `variant` and `size`. Color is the text layer's fill variable. Heading's level stays in code: it sets the page outline, not the look.
- **Grid** has no component, because Figma cannot follow a frame's own width (0069), and slots cannot use grid auto layout. Its page explains how to build a grid from a frame with the `layout/…` grid styles.
- A test checks that every code prop has a row in Props and every row a code prop, that each script is under the Figma MCP's 50,000 characters, and that a changed script stops.

## Consequences

- A component change reaches Figma by rebuilding the scripts and running them. Nothing on these pages is edited by hand.
- Each new component adds its page to `components.js`, with its Props rows.
- Icon's script is near the 50,000-character limit because of the paths. Growing the icon set will need the Icon page split into two scripts.
- The agent sends each script as text, so a long one can arrive with a typo. The data check turns that into a failed run instead of a wrong icon.
- Stack's alignment overrides do not survive a variant change in Figma, while code keeps them. Props says so.
