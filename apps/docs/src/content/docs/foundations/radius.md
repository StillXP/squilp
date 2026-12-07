---
title: Radius
description: Soft corners for controls, containers and pills, and two border widths.
---

## Overview

Squilp's corners are soft. Three radii cover every component family: controls, containers, and pills for tags and badges. This page also covers the two border widths.

## Tokens

| Token | For |
| --- | --- |
| `radius.control` | Buttons and inputs: 8 px |
| `radius.container` | Cards and other containers: 12 px |
| `radius.pill` | Tags and badges: fully round ends |
| `border.width.thin` | Most borders: 1 px |
| `border.width.thick` | Emphasis, such as a selected control: 2 px |

## Usage

- Pick the radius for what the element is. A large button still uses `radius.control`.
- Border colors come from the color roles, such as `color.border.strong` (see Color).

## Platforms

- **CSS:** `var(--squilp-radius-control)`, `var(--squilp-border-width-thin)`, in px.
- **Tailwind:** `rounded-control`, `rounded-container`, `rounded-pill`, `border-thin` and `border-thick`.
- **React Native:** `theme.ios.radius.control`, `theme.ios.border.width.thin`.
- **Figma:** the Dimensions collection, offered for corner radius and stroke width.

## Accessibility

- A border that shows where a control is needs 3:1 contrast against its surface, so use `color.border.strong` rather than `color.border.default` for control outlines.
