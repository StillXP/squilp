# 0043: Type tokens

Status: Accepted, web variables superseded by 0044 · Date: 2026-12-04

## Context

The plan sets the fonts: Inter on the web, the system fonts on iOS and Android, and JetBrains Mono for code. The audit marked Lock In's typography Rework: its scale and styles were made for VolleyXP and carry over, but its letter spacing is not valid DTCG and native needs the system fonts. Its line heights are percentages, which give fractions of a pixel.

## Options considered

- Scale: Lock In's sizes, a ratio of 1.2, or a ratio of 1.25.
- Line heights: rounded to the 4 px grid, or to the nearest whole pixel.
- Semi Bold: keep it and check it on Android, or use Bold or Medium.

## Decision

- **Styles:** Lock In's 15: display, heading xl to xs, body lg to sm, label lg to sm, caption, overline and code, as `text.display`, `text.heading.md` and so on, in `packages/tokens/src/text.tokens.json`.
- **Sizes and weights:** Lock In's. Sizes 12, 14, 16, 18, 20, 24, 30, 36 and 48. Bold for display and heading xl, Semi Bold for the other headings and the overline, Medium for labels, Regular for the rest.
- **Line heights:** Lock In's percentages rounded to the 4 px grid, stored as a ratio, as DTCG requires.
- **Letter spacing:** Lock In's percentages turned into px.
- **Primitives:** `font.family`, `font.size` and `font.weight` in `font.tokens.json`. They are not built, like color primitives (0041).
- **Fonts:** `text.family.default` and `text.family.code` are Inter and JetBrains Mono on the web. The platform files set the system font and a monospace font on iOS and Android.
- **Web:** sizes in rem, so text follows the browser's text size. Each style is one CSS variable per property and one Tailwind class, such as `text-heading-md`, that sets all of it. Tailwind's page font is Squilp's.
- **React Native:** one style object per style, with the line height in px.
- **Semi Bold:** kept, and checked on an Android phone. If it looks too heavy, it changes to Bold or Medium.

## Consequences

- Swapping the display font per theme is gone, because there are no themes (decision 9).
- Scores use each font's tabular figures, as the plan says, not the code font.
- The overline is set in capitals by the component that uses it, because DTCG has no text transform.
- Form inputs stay at 16 px or more so iOS Safari does not zoom. That is part of Text field.
- How far native text grows with the system text size is decided with the Text component.
- Apps load Inter themselves. Shipping the font in a package is decided with the React package.
