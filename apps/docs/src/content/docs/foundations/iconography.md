---
title: Iconography
description: A semantic icon map on Material Symbols, the same SVG icons on every platform.
---

## Overview

Squilp's icons are Material Symbols, in the Rounded style at weight 400, drawn as SVG on every platform. Each icon is named for what it means, such as `remove`, and the **icon map** in `@squilp/core` says which symbol it shows, such as a bin. An icon's picture can change without renaming it everywhere.

Every icon comes outlined and filled. The filled version is for selected states, such as the current tab.

## Icons

| Group | Names |
| --- | --- |
| Actions | close, confirm, search, menu, add, edit, remove, more, filter, sort, share, download, settings |
| Status | info, warning, error, success, mixed |
| Navigation | back, forward, next, previous, external, expand, show, hide |
| Content | date, time, person, team, notifications, favorite, prize, bracket, stream |
| Formatting | bold, italic, heading, list, link |

## Tokens

| Token | For |
| --- | --- |
| `size.icon.sm`, `size.icon.md`, `size.icon.lg`, `size.icon.xl` | Icon sizes: 16, 20, 24 and 32 px |

Icons take their color from the text roles, such as `color.text.default` or `color.text.danger` (see Color).

## Usage

- Pick an icon by meaning, so two places that mean the same thing use the same name.
- To add an icon, put a name for its meaning and the Material Symbols icon it shows in `packages/core/icons/map.json`.
- Volleyball icons, such as a court or a rotation, are drawn in the same style when VolleyXP first needs one.

## Platforms

- **Shared logic:** `icons`, `iconNames` and `iconViewBox` from `@squilp/core`. Each icon has a `path` and a `filled` path, drawn on Material's 960-unit view box.
- **React and React Native:** the Icon component draws from the map; React Native uses `react-native-svg`.
- **Figma:** not in the library yet.

## Accessibility

- An icon beside visible text is decorative and hidden from screen readers.
- A control with only an icon, such as Icon button, names itself with its `label`, which screen readers read out.
- Status icons repeat what the text says; they never carry meaning on their own.
