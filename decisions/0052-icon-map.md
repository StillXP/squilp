# 0052: The icon map

Status: Accepted · Date: 2026-12-07

## Context

0017 chose Material Symbols as SVG on every platform, behind a semantic icon map, with volleyball icons drawn in the same style. The plan puts the map in `@squilp/core`. Material Symbols comes in three styles (Outlined, Rounded, Sharp), several weights and a filled version of each icon. VolleyXP shows no volleyball-specific icons today.

## Options considered

- Style: Outlined, Rounded or Sharp.
- Source: the `@material-symbols/svg-400` package as a dev dependency, or SVG files copied by hand from Google's repository at a pinned commit.
- Volleyball icons: drawn now, or when VolleyXP needs them.

## Decision

- **Style:** Rounded, weight 400, which suits the soft radius and Inter. The filled version is for selected states, such as the current tab.
- **Source:** `@material-symbols/svg-400` 0.50.0 (Apache 2.0), a dev dependency of `@squilp/core`. Its build copies the path data of only the mapped icons into `src/icons.generated.ts`, so nothing else ships. Its licence ships with the package.
- **Map:** `packages/core/icons/map.json` names each icon for what it means, with the Material symbol it shows and a description. 29 icons to start, for the planned components: actions, statuses, navigation and content.
- **Volleyball icons:** drawn when VolleyXP needs one. Material Symbols already has a ball, a scoreboard, a trophy, a stadium and a timer.

## Consequences

- Updating Material Symbols means bumping the dev dependency; a test fails if the built icons no longer match the package.
- The Icon components in phase 3 draw `path` or `filled` on Material's 960 unit view box, at the `size.icon` tokens.
- The MCP server can list the icon names and descriptions.
- The icons are not in the Figma library yet.
