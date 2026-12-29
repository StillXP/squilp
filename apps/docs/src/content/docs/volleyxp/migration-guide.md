---
title: Migration guide
description: How VolleyXP's web app moved from Lock In and styled-components to Squilp, and how its screens are built now.
sidebar:
  order: 0
---

## Overview

VolleyXP's web app moved from Lock In to Squilp screen by screen, and Lock In was removed in December 2026 (0171). The app now uses Squilp's components, VolleyXP's own from `@volleyxp/react`, and CSS Modules with Squilp's CSS variables for page layout (0161).

Only the bracket, the match card and the match details were final designs, so `@volleyxp/react` rebuilt them. Every other screen was redesigned with Squilp's components and [patterns](/patterns/forms/), not copied over one style at a time.

The tables below say what replaced each part of Lock In. They help when reading VolleyXP's older code, or moving another app.

## Building a screen

1. **Start from components.** Use Squilp's, then `@volleyxp/react`'s, before writing any markup of your own.
2. **Lay out with Stack or Grid.** Where a page needs a layout of its own, write a CSS Module beside it, with Squilp's variables for every color, space, border, radius and duration.
3. **Set text with Text and Heading,** or with `@squilp/tokens/text-styles.module.css`, never one property at a time.
4. **Connect the MCP server** to your editor's agent, so it looks up components and tokens and runs `check_usage` before it hands code over.

The app's root layout loads the styles once:

```tsx
import '@squilp/tokens/tokens.css';
import '@squilp/react/styles.css';
import '@volleyxp/react/styles.css';
import './fonts.css';
import './globals.css';
```

Squilp names the Inter font but does not load it. VolleyXP loads it in `fonts.css`, from `@fontsource-variable/inter`. `globals.css` sets the page's background, text and `color-scheme` with Squilp's variables.

## Components

| Lock In | Squilp | What changes |
| --- | --- | --- |
| `Button` | Button | `onClick` becomes `onPress`. Variants and sizes keep their names. Drop `loadingLabel`: while loading, Button announces its text and "Loading". Drop `style`. |
| `Button` with only an icon and `aria-label` | Icon button | Its `label` is the name screen readers read. |
| `InputField` | Text field | `onChange` gets an event; `onValueChange` gets the value. `hint` becomes `description`. `type="number"` keeps a string and brings a number keyboard, so drop `inputMode` and check the range when the form is sent, with `error`. |
| `InputField` with `type="date"`, or any other date input | Date picker | `value` and `onValueChange` keep the `YYYY-MM-DD` text. `min` and `max` keep their names. In a React Native app, also install `@react-native-community/datetimepicker`; outside Expo Go that needs a new build (0142). |
| `Link` with `as={NextLink}` | Link | Keep `href`, and route with `onPress={() => router.push(href)}`. A click with a modifier key still opens a new tab. `standalone` keeps its name. |
| `Tag` for a status | Badge | `tone="brand"` becomes `accent`; `neutral`, `info`, `warning` and `danger` keep their names. Squilp's Tag is for filters people remove. |
| `RadioGroup` | Radio group | `legend` becomes `label`. |
| `Toggle` | Switch | `label`, `checked` and `onCheckedChange` keep their names. Drop `size`. |
| `Icon` | Icon | Icon names follow Squilp's set. Pick one by meaning from the [iconography](/foundations/iconography/) page. |
| `setColorMode`, `getResolvedColorMode` | `data-color-mode` | No function: set `data-color-mode` to `light`, `dark` or `high-contrast` on `<html>`, and store the choice yourself. |
| A heading or paragraph styled with `cssVars.typography` | Heading, Text | `heading.*` becomes Heading's `size`, with the `level` the page's outline needs. `body.*`, `label.*` and `overline` become Text's `variant`. |
| A `div` with flex and a `cssVars.space` gap | Stack | `gap` takes `xs` to `xl`. |

## Tokens

Squilp has fewer tokens than Lock In, each named by its role, so a few Lock In tokens fold into one. Set text through Text and Heading where you can, and use the variables in CSS Modules.

| Lock In (`cssVars`) | Squilp |
| --- | --- |
| `color.text.primary` | `--squilp-color-text-default`, or Text's default |
| `color.text.secondary`, `color.text.tertiary` | `--squilp-color-text-muted`, or Text `color="muted"` |
| `color.text.brand` | `--squilp-color-text-accent` |
| `color.text.danger`, `.success`, `.info` | `--squilp-color-text-danger`, `--squilp-color-text-success`, `--squilp-color-text-info` |
| `color.icon.secondary` | Icon `color="muted"` |
| `color.surface.default` | `--squilp-color-background-raised` |
| `color.background.subtle` | `--squilp-color-background-subtle` |
| The page background | `--squilp-color-background-page` |
| `color.border.subtle`, `color.border.default` | `--squilp-color-border-default` |
| `color.border.strong` | `--squilp-color-border-strong` |
| `border.width.thin` | `--squilp-border-width-thin` |
| `radius.sm`, `radius.md` | `--squilp-radius-control` |
| `radius.lg`, `radius.xl` | `--squilp-radius-container` |
| `shadow.md` | `--squilp-elevation-raised` |
| `shadow.lg` | `--squilp-elevation-overlay` |
| `motion.duration.fast` | `--squilp-motion-duration-fast` |
| `space.*` as padding | `--squilp-space-inset-sm` to `--squilp-space-inset-lg` |
| `space.*` between stacked items | Stack's `gap`, or `--squilp-space-stack-xs` to `--squilp-space-stack-xl` |
| `space.*` between items in a row | `--squilp-space-inline-xs` to `--squilp-space-inline-lg` |
| `typography.*`, `font.size.*`, `font.weight.*` | Text or Heading, or a class from the text styles |
| `font.family.sans` | `--squilp-text-family-default`, set once on the page |

## An example

The start of the match scorer, before:

```tsx
<section aria-label="Scoring" style={{ display: "flex", flexDirection: "column", gap: cssVars.space.md, padding: `${cssVars.space.sm} ${cssVars.space.lg}` }}>
  <h3 style={{ font: cssVars.typography.label.lg, color: cssVars.color.text.primary, margin: 0 }}>Score this match</h3>
  {state.phase === "waiting" && <p style={muted}>Scoring opens once both teams are known.</p>}
```

After:

```tsx
<section aria-label="Scoring" className={styles.scoring}>
  <Stack gap="md">
    <Heading level={3} size="xs">Score this match</Heading>
    {state.phase === 'waiting' && (
      <Text variant="body-sm" color="muted">Scoring opens once both teams are known.</Text>
    )}
```

```css
.scoring {
  padding: var(--squilp-space-inset-sm) var(--squilp-space-inset-lg);
}
```

No inline styles are left, and every value comes from a Squilp prop or variable.

## Checking a screen

A screen is done when:

- its CSS Module has no raw color, size or duration where a token fits. The app's own lint does not check this yet, so check it by hand;
- the MCP server's `check_usage` finds nothing a token could replace;
- its axe test passes;
- it works by keyboard, and with a screen reader where it has live or changing content.
