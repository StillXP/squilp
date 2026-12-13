---
title: Sizing
description: Control heights, icon sizes and the smallest area a control can be pressed in.
---

## Overview

Controls come in three heights and icons in four sizes. Every control also has a minimum area it can be pressed in, which follows WCAG on the web, Apple's guidelines on iOS and Material Design on Android.

## Tokens

| Token | For |
| --- | --- |
| `size.control.sm`, `size.control.md`, `size.control.lg` | Heights of buttons, inputs and other controls: 32, 40 and 48 px |
| `size.icon.sm`, `size.icon.md`, `size.icon.lg`, `size.icon.xl` | Icon sizes: 16, 20, 24 and 32 px |
| `size.target.min` | The smallest area a control can be pressed in: 24 px on the web, 44 on iOS and 48 on Android |
| `size.overlay.sm` | The widest small overlays, such as popovers, grow: 320 px. They narrow to fit a smaller screen |

## Usage

- `size.control.md` is the default control height.
- A control drawn smaller than `size.target.min` still gets a pressable area of at least that size.
- Match icon size to the text beside it.
- Sizing is comfortable only for now. A compact density comes with the first component that needs it.

## Platforms

- **CSS:** `var(--squilp-size-control-md)`, `var(--squilp-size-target-min)`, in rem.
- **Tailwind:** from the spacing scale, such as `h-control-md`, `size-icon-md` and `min-h-target-min`.
- **React Native:** `theme.ios.size.control.md`, `theme.android.size.target.min`, in px, with each platform's own minimum target.
- **Figma:** the Dimensions collection, offered for width and height.

## Accessibility

- Targets meet WCAG 2.2's target size (2.5.8) on the web, and each platform's own guideline on mobile.
- Sizes are in rem on the web, so controls grow with the browser's text size.
