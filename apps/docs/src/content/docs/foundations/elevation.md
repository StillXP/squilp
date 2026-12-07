---
title: Elevation
description: Three levels of elevation, shown by a shadow and a surface color.
---

## Overview

Squilp has three levels above the page: raised, overlay and modal. Each level has a shadow and a matching surface color. The shadows are the same in every color mode. In dark mode, where shadows barely show, the surface colors tell the levels apart.

## Tokens

| Token | For | Surface |
| --- | --- | --- |
| `elevation.raised` | Cards | `color.background.raised` |
| `elevation.overlay` | Menus, popovers and sheets | `color.background.overlay` |
| `elevation.modal` | Dialogs | `color.background.modal` |

## Usage

- Always pair a level's shadow with its surface color, so the level reads in every mode.
- Keep to three levels. A toast that sits above a dialog uses a higher layer (see Layering).

## Platforms

- **CSS:** `box-shadow: var(--squilp-elevation-raised)`.
- **Tailwind:** `shadow-raised`, `shadow-overlay` and `shadow-modal`.
- **React Native:** `theme.ios.elevation.raised`, the same box-shadow string as the web, which React Native 0.76 and later read on both platforms.
- **Figma:** the effect styles `elevation/raised`, `elevation/overlay` and `elevation/modal`.

## Accessibility

- A shadow alone does not show where a surface ends for everyone, so each level also has its own surface color.
