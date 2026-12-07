# 0049: Dimensions, elevation and grids in Figma

Status: Accepted · Date: 2026-12-07

## Context

The Figma sync (0046) brought in color and type. Spacing, sizing, radius, borders, elevation, motion and layering (0047) and layout (0048) were not in Figma yet. 0039 left open how Figma shows the values that differ by platform: the minimum target and the fonts. Figma variables cannot hold shadows, prototype animations cannot take variables, and Figma has no stacking order. Layout grids and grid styles can take variables for their column count, gutter and margin.

## Options considered

- Collections: one Dimensions collection, like Lock In's, or one per foundation.
- Platform values: web values with the other platforms noted, Web, iOS and Android modes, or a variable per platform for the values that differ.
- Elevation: effect styles, or left out.
- Motion and layering: left out, or plain numbers that nothing can bind.
- Grid: gutters and margins only, or also the column counts with a grid style per size class.

## Decision

- **Dimensions:** one collection with the spacing scale and names, sizes, the radius names, border widths, breakpoints, size classes, the grid and the content width. Each variable is offered only in its own picker: spacing, gutters and margins for gaps and padding, sizes, breakpoints and widths for width and height, radius for corners, border widths for strokes. The radius scale is a primitive, unpublished and in no picker, as in code.
- **Platform values:** web values. `size/target/web`, `ios` and `android` sit beside `size/target/min`, so a phone screen binds its own minimum. Figma keeps Inter on every platform.
- **Elevation:** three effect styles, `elevation/raised`, `overlay` and `modal`, made by the Figma script.
- **Grids:** the column counts are variables offered in no picker. The script makes three grid styles, `layout/compact`, `medium` and `expanded`: stretch column grids whose count, gutter and margin are bound to the grid variables. Designers apply the style. The grid overlay uses Figma's own color, a design aid that never reaches code.
- **Motion and layering** stay out of Figma, since nothing there can bind them.
- **Review page:** Console MCP lists at most 20 creates. The review page can read Figma's variable names and list every create, and keeps its incomplete warning unless its count matches the dry run's.

## Consequences

- Designers use the Dimensions variables, the elevation effect styles and the layout grid styles. Motion and stacking are specified in the docs pages, not in Figma.
- A stretch grid has no maximum width: the content width is a variable a frame sets as its width.
- A change to the grid, elevation or text tokens reaches Figma only when the Figma script runs after the import.
- The Figma pages can move to variables (roadmap row 33), and the drift check covers the new collection.
