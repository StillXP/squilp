# 0069: Grid follows its own width

Status: Accepted · Date: 2026-12-10

## Context

0048 gives components three size classes and the layout grid's columns and gutters for each, and left how component CSS gets breakpoint values to phase 3. Grid can follow the window's width or its own. Bracket and Card will put grids in narrow spaces.

## Options considered

- Its own width: a container query on the web, and `onLayout` with `sizeClassFor` on React Native.
- The window's width: media queries on the web, and `useWindowDimensions` on React Native.

## Decision

- **Its own width.** On the web, Grid wraps its grid in an element with `container-type: inline-size`, and container queries at 40rem and 64rem, the size class tokens' values (0066), switch the columns and gutter. On React Native, Grid measures itself with `onLayout` and passes the width to `sizeClassFor` from `@squilp/core`.
- **Chosen columns:** Grid sets them as custom properties on its own element, `--grid-columns-compact` and so on, which its CSS Module reads with the layout grid as the fallback. Apps still cannot pass a style (0031).
- **Before the first layout on React Native,** the window's width stands in.
- **Checks:** `gridColumnsBySizeClass` in `@squilp/core` checks columns the same way on both platforms: whole numbers from 1 to 12, or a `RangeError`.

## Consequences

- A grid inside a card or a bracket fits its space on every platform.
- On the web, Grid adds a wrapper element.
- On React Native, a narrow grid can draw once at the window's columns before it measures itself.
- A web `useSizeClass()` hook is not needed yet; 0048's hooks come when a component needs the window's size class.
