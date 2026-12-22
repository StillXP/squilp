---
title: Migration guide
description: Moving VolleyXP's web app from Lock In and styled-components to Squilp and Tailwind, screen by screen.
sidebar:
  order: 0
---

## Overview

VolleyXP's web app is built on Lock In: `@lockin/react` components, `cssVars` from `@lockin/tokens` in inline styles, and styled-components in the bracket and the create wizard. This guide moves it to Squilp's components, with Tailwind and Squilp's theme for page layout (0030). Lock In is retired once nothing imports it (0134).

Only the bracket, the match card and the match details are final designs. Squilp already rebuilds them in `@volleyxp/react`, so the app swaps those in. Every other screen was generated without a plan, so it is redesigned with Squilp's components and [patterns](/patterns/forms/), not copied over one style at a time. The tables below say what replaces each part, so a redesigned screen does not miss anything the old one did.

## Before you start

1. **Move to React 19.** Done: `@squilp/react` needs it, and Next.js 15 supports it.
2. **Add Squilp:** `@squilp/react` and `@squilp/tokens` from npm, and `@volleyxp/react` from the workspace.
3. **Add the theme.** In `globals.css`, import Tailwind, then Squilp's theme, then the component styles:

   ```css
   @import 'tailwindcss';
   @import '@squilp/tokens/tailwind.css';
   @import '@squilp/react/styles.css';
   ```

4. **Add the lint rules.** Copy Squilp's Tailwind rules from `lint/tailwind.js`, so a raw value, a bracket class or a class outside the theme fails the build (0030).
5. **Connect the MCP server** to your editor's agent, so it looks up components and tokens and runs `check_usage` before it hands code over.

Move one screen at a time. Both systems work side by side until the last screen moves.

## Order of work

1. **The bracket and match details.** Replace `@volley/bracket` with `Bracket`, `MatchCard` and `MatchView` from `@volleyxp/react`. They keep VolleyXP's bracket model, so the data they take does not change.
2. **The tournament and event pages,** with `StandingsTable`, `ScheduleList`, `TeamIdentity`, `FilterBar` and `StatTile` from `@volleyxp/react`.
3. **The forms:** sign in, sign up, create, join and team registration, following the [forms pattern](/patterns/forms/).
4. **The home page and the dashboard.**
5. **The match scorer,** following the [live and network states pattern](/patterns/live-and-network-states/).
6. **Retire Lock In** (below).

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

Lock In's tokens become Tailwind classes for layout, or a component prop. Squilp has fewer tokens, each named by its role, so a few Lock In tokens fold into one.

| Lock In (`cssVars`) | Squilp |
| --- | --- |
| `color.text.primary` | `text-default`, or Text's default |
| `color.text.secondary`, `color.text.tertiary` | `text-muted`, or Text `color="muted"` |
| `color.text.brand` | `text-accent` |
| `color.text.danger`, `.success`, `.info` | `text-danger`, `text-success`, `text-info` |
| `color.icon.secondary` | Icon `color="muted"` |
| `color.surface.default` | `bg-raised` |
| `color.background.subtle` | `bg-subtle` |
| The page background | `bg-page` |
| `color.border.subtle`, `color.border.default` | `border-default` |
| `color.border.strong` | `border-strong` |
| `border.width.thin` | `border-thin` |
| `radius.sm`, `radius.md` | `rounded-control` |
| `radius.lg`, `radius.xl` | `rounded-container` |
| `shadow.md` | `shadow-raised` |
| `shadow.lg` | `shadow-overlay` |
| `motion.duration.fast` | `duration-fast` |
| `space.*` as padding | `p-inset-sm`, `p-inset-md`, `p-inset-lg` |
| `space.*` between stacked items | Stack's `gap`, or `gap-stack-xs` to `gap-stack-xl` |
| `space.*` between items in a row | `gap-inline-xs` to `gap-inline-lg` |
| `typography.*`, `font.size.*`, `font.weight.*` | Text or Heading. Set text styles through them, not one property at a time. |
| `font.family.sans` | Nothing: the page sets it once with `font-default` |

## From styled-components to Tailwind

styled-components has been in maintenance mode since 2025. VolleyXP uses it for the bracket, which `@volleyxp/react` replaces, and for the create wizard, which is redesigned. So no styled component is converted one to one. Where a screen still needs a container, use a `div` with Squilp classes:

```tsx
// Before: the wizard's card, in App.tsx
const WizardCard = styled.div`
  background: ${cssVars.color.surface.default};
  border: ${cssVars.border.width.thin} solid ${cssVars.color.border.subtle};
  border-radius: ${cssVars.radius.xl};
  box-shadow: ${cssVars.shadow.md};
  padding: ${cssVars.space.xl};
  width: 100%;
  max-width: 540px;
  display: flex;
  flex-direction: column;
  gap: ${cssVars.space.lg};
`

// After
<div className="w-full max-w-overlay-md rounded-container border-thin border-default bg-raised p-inset-lg shadow-raised">
  <Stack gap="lg">…</Stack>
</div>
```

The raw 540 px width has no token. The nearest is `size.overlay.md`, 28 rem, which suits a one-column form.

When the last styled component is gone, remove `styled-components`, `StyledComponentsRegistry` and its use in the root layout.

## An example

The start of the match scorer, before:

```tsx
<section aria-label="Scoring" style={{ display: "flex", flexDirection: "column", gap: cssVars.space.md, padding: `${cssVars.space.sm} ${cssVars.space.lg}` }}>
  <h3 style={{ font: cssVars.typography.label.lg, color: cssVars.color.text.primary, margin: 0 }}>Score this match</h3>
  {state.phase === "waiting" && <p style={muted}>Scoring opens once both teams are known.</p>}
```

After:

```tsx
<section aria-label="Scoring" className="px-inset-lg py-inset-sm">
  <Stack gap="md">
    <Heading level={3} size="xs">Score this match</Heading>
    {state.phase === 'waiting' && (
      <Text variant="body-sm" color="muted">Scoring opens once both teams are known.</Text>
    )}
```

No inline styles are left, and every value comes from a Squilp class or prop.

## Checking a screen

A screen has moved when:

- it imports nothing from `@lockin/react`, `@lockin/tokens` or `styled-components`;
- lint passes, with Squilp's Tailwind rules;
- the MCP server's `check_usage` finds nothing;
- its axe test still passes in light, dark and high contrast. VolleyXP's `vitest-axe` tests stay;
- it works by keyboard, and with a screen reader where it has live or changing content.

## Retiring Lock In

When a search for `@lockin/` and `styled-components` across the app finds nothing:

1. Remove `@lockin/react`, `@lockin/tokens`, `styled-components` and `@volley/bracket` from `package.json`.
2. Delete `StyledComponentsRegistry.tsx` and the bracket package.
3. Run the build, lint and tests.
