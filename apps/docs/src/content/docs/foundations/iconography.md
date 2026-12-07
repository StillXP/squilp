---
title: Iconography
description: A semantic icon map on Material Symbols, the same SVG icons on every platform.
---

## Overview

Squilp's icons are Material Symbols, in the Rounded style at weight 400, drawn as SVG on every platform. Each icon has a name for what it means, such as `remove`, rather than what it shows, such as a bin. The **icon map** in `@squilp/core` connects the two, so an icon can change without renaming it everywhere.

Each icon has an outlined version and a filled one. The filled version is for selected states, such as the current tab.

## Icons

| Group | Names |
| --- | --- |
| Actions | close, confirm, search, menu, add, edit, remove, more, filter, sort, share, download, settings |
| Status | info, warning, error, success |
| Navigation | back, next, previous, expand, show, hide |
| Content | date, time, person, team, notifications, favorite |

## Tokens

| Token | For |
| --- | --- |
| `size.icon.sm`, `size.icon.md`, `size.icon.lg`, `size.icon.xl` | Icon sizes: 16, 20, 24 and 32 px |

Icons take their color from the text roles, such as `color.text.default` or `color.text.danger` (see Color).

## Usage

- Pick an icon by meaning. If two places mean the same thing, they use the same name.
- Need an icon that is not in the map? Add a name for its meaning and the Material Symbols icon it shows to `packages/core/icons/map.json`.
- Volleyball icons, such as a court or a rotation, are drawn in the same style when VolleyXP first needs one.

## Platforms

- **Shared logic:** `icons`, `iconNames` and `iconViewBox` from `@squilp/core`. Each icon has a `path` and a `filled` path, drawn on Material's 960-unit view box.
- **React and React Native:** the Icon component draws from the map; React Native uses `react-native-svg`.
- **Figma:** not in the library yet.

## Accessibility

- An icon beside visible text is decorative and hidden from screen readers.
- A control with only an icon, such as Icon button, names itself with its `label`, which screen readers read out.
- Status icons repeat what the text says; they never carry meaning on their own.
