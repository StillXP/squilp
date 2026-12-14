---
title: Typography
description: Fifteen text styles built from one type scale, in each platform's own fonts.
---

## Overview

Text uses each platform's own fonts: Inter on the web, SF Pro on iOS and Roboto on Android. Code uses JetBrains Mono on the web and each platform's monospace font on mobile.

Fifteen **text styles** cover everything the components need. Each style sets the font family, size, weight, line height and letter spacing together, all taken from a shared **type scale**. Line heights sit on the 4 px grid.

## Tokens

| Style | For |
| --- | --- |
| `text.display` | The largest text, such as a hero score |
| `text.heading.xl`, `text.heading.lg`, `text.heading.md`, `text.heading.sm`, `text.heading.xs` | Headings, from page titles down to small section titles |
| `text.body.lg`, `text.body.md`, `text.body.sm` | Running text; `text.body.md` is the default |
| `text.label.lg`, `text.label.md`, `text.label.sm` | Labels on controls, such as buttons and inputs |
| `text.strong.md`, `text.strong.sm` | Bold at `text.body.md`'s and `text.caption`'s sizes, for words that must stand out, such as a match's winner |
| `text.caption` | Small supporting text |
| `text.overline` | A small heading above a title |
| `text.code` | Code |

Display, the largest heading and the strong styles are bold, the other headings and the overline semibold, labels medium, and everything else regular.

The type scale is made of `font.size`, `font.weight`, `line-height` and `letter-spacing`. Its steps are numbered, so a new step can go between two others. The families are `text.family.default` and `text.family.code`.

## Usage

- Squilp's own components use only the fifteen text styles.
- Apps may also combine steps of the scale directly while the system is young, such as a size with a weight. Combinations that keep coming up in VolleyXP become text styles later.
- The heading level follows the page's structure. Choose the text style for its size separately.
- Scores use the font's tabular figures, so digits line up in columns. Do not switch scores to the code font to get even digits.

## Platforms

- **CSS:** the scale is built as variables, such as `var(--squilp-font-size-300)` and `var(--squilp-line-height-300)`, in rem. The styles have no variables of their own.
- **CSS Modules:** components import `@squilp/tokens/text-styles.module.css` and add a style's class, such as `textStyles['heading-md']`, so the styles land in the stylesheet once. A lint rule stops their CSS Modules setting font properties or scale variables themselves.
- **Tailwind:** one class per style sets all five properties, such as `text-heading-md` or `text-body-sm`. Apps combining the scale use `text-200` (which brings its own default line height), `font-semibold`, `leading-300` and `tracking-400`. Use `tabular-nums` for scores.
- **React Native:** one style object per style, such as `theme.ios.text.heading.md`, with the line height in px. Scores use `fontVariant: ['tabular-nums']`.
- **Figma:** the text styles, named like `heading/md`, with every property bound to the Typography variables. The scale variables can also be bound to any text layer.

## Accessibility

- Web sizes are in rem, so text follows the browser's text size setting. Never set font sizes in px.
- On iOS and Android, text follows the system text size. Do not turn off font scaling.
