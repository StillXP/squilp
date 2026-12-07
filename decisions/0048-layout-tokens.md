# 0048: Layout tokens and size classes

Status: Accepted · Date: 2026-12-07

## Context

The plan sets Tailwind's default breakpoints (640, 768, 1024, 1280, 1536), which Lock In also used, and three size classes that components design for: compact under 640, medium 640 to 1023 and expanded from 1024. Since 0030 the Tailwind theme had no breakpoints, so `md:` did not work. Lock In had no column grid. The roadmap asks for a React Native size class hook, but no component package has React or React Native set up yet.

## Options considered

- Size classes in Tailwind: breakpoints only, or also `medium:` and `expanded:` variants.
- Grid: column, gutter and margin tokens per size class, or none.
- Hook: a shared function now and the hooks in phase 3, or React Native in the repo now for a real hook.
- Safe areas: `env(safe-area-inset-*)` on the web and `react-native-safe-area-context` on React Native, recorded now.

## Decision

- **Breakpoints:** `breakpoint.sm` to `breakpoint.2xl`, in rem on the web. Tailwind's `sm:` to `2xl:` and `max-*:` work again. Tailwind gets the values themselves, because media queries cannot read CSS variables.
- **Size classes:** `size-class.medium` and `size-class.expanded` point at the sm and lg breakpoints. Compact is everything below medium. They are not Tailwind variants: apps use breakpoints, components use size classes.
- **Grid:** `layout.grid.columns`, `gutter` and `margin` per size class: 4 columns with 16 px gutters and margins, 8 with 24 px, and 12 with 24 px gutters and 32 px margins. Content is at most 1280 px wide (`layout.width.content`, `max-w-content`). Apps build grids with Tailwind's `grid-cols-*`, `gap-*` and `px-*`.
- **Hook:** `sizeClassFor(width)` in `@squilp/core`, shared by web and React Native. Each platform's `useSizeClass()` wraps it when the component packages are set up in phase 3. A test keeps its widths equal to the tokens.
- **Safe areas:** layout components use `env(safe-area-inset-*)` on the web. On React Native they use `react-native-safe-area-context`, which Expo includes; adding it to `@squilp/react-native` comes for approval in phase 3. Tokens cannot hold safe areas, because the device reports them at runtime.

## Consequences

- Components cannot read breakpoint variables in their CSS media queries. How component CSS gets the values at build time is a phase 3 choice.
- The roadmap's React Native size class hook moves to phase 3, with the first native component.
- The reflow rules, such as stacking columns on compact, are written on the layout docs page.
- Container queries, which size a component by its own width rather than the window's, can use `sizeClassFor` too once a component needs them.
