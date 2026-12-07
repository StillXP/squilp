---
title: Spacing
description: A 4 px spacing scale, with names for padding, vertical gaps and horizontal gaps.
---

## Overview

Every space in Squilp is a step on a 4 px grid, from 4 to 128 px. Purpose names sit on top of the steps: **inset** for padding inside an element, **stack** for vertical gaps between elements, and **inline** for horizontal gaps.

## Tokens

| Token | For |
| --- | --- |
| `space.1` to `space.32` | The steps: the number times 4 px, so `space.4` is 16 px. The steps are 1, 2, 3, 4, 6, 8, 12, 16, 24 and 32 |
| `space.inset.sm`, `space.inset.md`, `space.inset.lg` | Padding inside an element |
| `space.stack.xs`, `space.stack.sm`, `space.stack.md`, `space.stack.lg`, `space.stack.xl` | Vertical gaps between elements |
| `space.inline.xs`, `space.inline.sm`, `space.inline.md`, `space.inline.lg` | Horizontal gaps between elements |

## Usage

- Reach for a purpose name first: it says why the space is there, and it changes with the system.
- Use the numbered steps for spaces that have no purpose name, such as a page margin.
- Spacing is comfortable only for now. A compact density comes with the first component that needs it, such as Data table.

## Platforms

- **CSS:** `var(--squilp-space-inset-md)`, `var(--squilp-space-4)`, in rem.
- **Tailwind:** both sets, such as `p-inset-md`, `gap-stack-md`, `gap-inline-sm` and `p-4`. Tailwind's own spacing scale is turned off, so only Squilp's steps exist.
- **React Native:** `theme.ios.space.inset.md`, `theme.ios.space[4]`, in px.
- **Figma:** the Dimensions collection, offered for gaps and padding.

## Accessibility

- Spacing is in rem on the web, so it grows with the browser's text size and keeps text from crowding.
- Keep enough space between controls that each can be pressed without hitting its neighbor (see Sizing).
