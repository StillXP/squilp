---
title: Color
description: Color roles for backgrounds, text and borders, in light, dark and high contrast.
---

## Overview

Squilp has one accent color, a purple, plus plain neutrals and four status colors: danger, success, warning and info. Live, for matches in progress, has its own names and uses the same red as danger.

Components and apps use **roles**, which name what a color is for, such as the page background or muted text. Each role points at a step in a primitive ramp, and each color mode points it at a different step. Primitives are never used directly, so every role changes correctly with the mode.

There are three modes: `light`, `dark` and `high-contrast`. With no mode set, Squilp is light. An app decides whether to follow the device's setting.

## Tokens

**Backgrounds**

| Token | For |
| --- | --- |
| `color.background.page` | The page itself |
| `color.background.raised` | Cards and other surfaces raised above the page |
| `color.background.overlay` | Menus, popovers and sheets |
| `color.background.modal` | Dialogs |
| `color.background.subtle` | Quiet areas that sit apart from the page |
| `color.background.accent` | Filled main actions, with `.hover` and `.pressed` states |
| `color.background.accent-subtle` | A light accent fill, such as a selected item |
| `color.background.danger`, `color.background.success`, `color.background.warning`, `color.background.info` | Filled status areas |
| `color.background.danger-subtle`, `color.background.success-subtle`, `color.background.warning-subtle`, `color.background.info-subtle` | Light status fills, such as banners |
| `color.background.live` | Live markers |

**Text and icons**

| Token | For |
| --- | --- |
| `color.text.default` | Body text and icons |
| `color.text.muted` | Secondary text |
| `color.text.accent` | Accent text, such as links |
| `color.text.danger`, `color.text.success`, `color.text.warning`, `color.text.info` | Status text on page and surface backgrounds |
| `color.text.live` | Live text |
| `color.text.on-accent` | Text on `color.background.accent` |
| `color.text.on-accent-subtle` | Text on `color.background.accent-subtle` |
| `color.text.on-danger`, `color.text.on-success`, `color.text.on-warning`, `color.text.on-info`, `color.text.on-live` | Text on the matching filled background |

**Borders**

| Token | For |
| --- | --- |
| `color.border.default` | Dividers between areas |
| `color.border.strong` | Borders that show where a control is, such as an input |
| `color.border.accent` | Selected and active controls |
| `color.border.danger` | Controls with an error |
| `color.border.focus` | The focus ring |

Values for every mode, and the full primitive palette with contrast, will appear here as live tables when the docs site is built.

## Usage

- Pair each `on-` text role with its own background: `color.text.on-accent` on `color.background.accent`, never on another fill.
- Icons use the text roles, so an icon matches the text beside it.
- Pick surfaces by elevation: `color.background.raised` for cards, `color.background.overlay` for menus and sheets, `color.background.modal` for dialogs. In dark mode these surfaces are what show the levels apart (see Elevation).
- Destructive buttons are outlined in danger beside a main action, and filled where the destructive action is the main one, such as in a confirmation dialog.
- Need a color that has no role? Propose a new role. Do not reach for a primitive or a raw value.

## Platforms

- **CSS:** `var(--squilp-color-text-default)`. Set `data-color-mode="dark"` or `"high-contrast"` on any element to switch the mode for everything inside it.
- **Tailwind:** `bg-page`, `bg-accent`, `text-default`, `text-on-accent`, `border-strong`, `outline-focus`. Tailwind's default palette is turned off. The `dark:` variant follows the color mode set on the page.
- **React Native:** `theme.ios.color.dark.textDefault`, with one set per platform and mode.
- **Figma:** the Color collection, with light, dark and high contrast modes. Background roles are offered for fills, text roles for text and border roles for strokes.

## Accessibility

- Text reaches 4.5:1 against the backgrounds it is paired with, and 7:1 in high contrast. Borders and filled controls reach 3:1 against their surface. The token build checks every pair in every mode and stops if one falls short without a recorded exception.
- `color.border.default` is decorative: it only divides areas, so it does not need 3:1. Never use it as the only outline of a control.
- Never show meaning with color alone. Live and winning, or an error and a success, also differ in text, an icon or shape, because red and green are hard to tell apart with red-green color blindness.
