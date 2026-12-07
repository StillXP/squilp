---
title: Layering
description: Stacking order for sticky headers, dropdowns, overlays, dialogs, toasts and tooltips.
---

## Overview

Layering sets what sits on top of what, once, for the whole system. Each layer is a z-index token, with gaps between the numbers for new layers.

## Tokens

| Token | For |
| --- | --- |
| `layer.base` | Normal page content |
| `layer.sticky` | Sticky headers |
| `layer.dropdown` | Menus and select lists |
| `layer.overlay` | Popovers, sheets and the dimmed backdrop behind them |
| `layer.modal` | Dialogs |
| `layer.toast` | Toasts, above dialogs so they stay visible |
| `layer.tooltip` | Tooltips, above everything |

## Usage

- Use the layer that matches the element. Never use a raw z-index.
- Sticky headers sit below dropdowns, so a menu opened near the top of a page is not hidden behind its header.
- Elevation is how high something looks; layering is what covers what (see Elevation).

## Platforms

- **CSS:** `z-index: var(--squilp-layer-dropdown)`.
- **Tailwind:** `z-sticky`, `z-dropdown`, `z-overlay`, `z-modal`, `z-toast` and `z-tooltip`.
- **React Native:** `theme.ios.layer.modal` as `zIndex`.
- **Figma:** not in the library, because Figma has no z-index to bind.

## Accessibility

- What covers the page also takes focus: when a dialog opens, focus moves into it and stays there until it closes.
