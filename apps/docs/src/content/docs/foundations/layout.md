---
title: Layout
description: Breakpoints for apps, size classes for components, and a column grid for each size class.
---

## Overview

Screens are sorted into three **size classes**: compact (phones), medium (small tablets and narrow windows) and expanded (large tablets and desktops). Components change their layout by size class, the same way on web and mobile.

Apps building web pages can also use the five **breakpoints**, which match Tailwind's own.

Each size class has a **column grid** with 4 columns on compact, 8 on medium and 12 on expanded. Page content is at most 1280 px wide, and forms 640 px.

## Tokens

| Token | For |
| --- | --- |
| `breakpoint.sm`, `breakpoint.md`, `breakpoint.lg`, `breakpoint.xl`, `breakpoint.2xl` | Media queries in apps |
| `size-class.medium`, `size-class.expanded` | Where medium and expanded start; compact is everything below medium |
| `layout.grid.columns` | Columns per size class: `.compact`, `.medium` and `.expanded` |
| `layout.grid.gutter` | Space between columns per size class |
| `layout.grid.margin` | Space at the page edges per size class |
| `layout.width.content` | The widest page content gets |
| `layout.width.form` | The widest a form or a message gets |
| `layout.width.sidebar` | The width of a page's side navigation |

Medium starts at the small breakpoint and expanded at the large one.

## Usage

- Apps use breakpoints. Components use size classes, which work the same way on web and React Native.
- Build page grids from the grid tokens; gutters and margins come from the spacing scale.
- Keep page content within `layout.width.content` on wide screens, centered on the window. A sidebar stays at the window's edge and doesn't move the content, as long as there is room for both.
- Keep forms and messages within `layout.width.form`, starting where the page's content starts.
- Let content that people pan or scroll sideways, such as a bracket or a canvas, use the full width.
- Layout components keep content clear of notches, rounded corners and home indicators. The device reports these safe areas at runtime, so they are not tokens.

## Platforms

- **CSS:** `var(--squilp-layout-grid-gutter-medium)`, `var(--squilp-layout-width-content)`. Breakpoints are in rem. Safe areas come from `env(safe-area-inset-*)`.
- **Tailwind:** `sm:` to `2xl:` and `max-*:` for breakpoints, `max-w-content`, `max-w-form` and `w-sidebar` for the widths, and `grid-cols-*`, `gap-*` and `px-*` for grids. Size classes are not Tailwind variants.
- **Shared logic:** `sizeClassFor(width)` from `@squilp/core` returns `compact`, `medium` or `expanded`. The component packages wrap it in a `useSizeClass()` hook.
- **React Native:** `theme.ios.sizeClass`, `theme.ios.breakpoint` and `theme.ios.layout.grid`, in px.
- **Figma:** the Dimensions collection, and the grid styles `layout/compact`, `layout/medium` and `layout/expanded`, whose column count, gutter and margin are bound to the variables.

## Accessibility

- Layouts reflow down to 320 CSS px wide without scrolling sideways, and keep working when text is enlarged to 200%.
- Reading order follows visual order at every size class.
