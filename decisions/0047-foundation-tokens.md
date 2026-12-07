# 0047: Spacing, sizing, radius, elevation, motion and layering tokens

Status: Accepted · Date: 2026-12-07

## Context

The audit marked Lock In's spacing, radius, border widths, motion and z-index Keep, and its shadows Rework, because Squilp has three elevation levels. The plan adds semantic spacing (inset, stack and inline), control heights per density mode, and minimum targets of 24 px on the web, 44 pt on iOS and 48 dp on Android.

## Options considered

- Spacing names: numbers that count 4 px steps, as in Tailwind (`space.4` is 16 px), or Lock In's sizes (`space.md`).
- Spacing in Tailwind: the number scale and the purpose names, or purpose names only.
- Layering: Lock In's order, with sticky headers above dropdowns, or sticky headers below them.
- Density: comfortable and compact now, or compact with the first component that needs it.

## Decision

- **Spacing:** Lock In's steps (4, 8, 12, 16, 24, 32, 48, 64, 96, 128) as `space.1` to `space.32`. Purpose names point at them: `space.inset` (padding), `space.stack` (vertical gaps) and `space.inline` (horizontal gaps). Tailwind gets both, as `p-4` and `p-inset-md`, because a spacing number cannot break a color mode.
- **Sizing:** `size.control` (32, 40, 48) and `size.icon` (16, 20, 24, 32). `size.target.min` is 24 px, and the platform files make it 44 on iOS and 48 on Android. Tailwind reads them from its spacing scale, as `h-control-md` and `min-h-target-min`.
- **Radius:** Lock In's scale stays in the source, because its sm to xl differ from Tailwind's own. `radius.control` (8), `radius.container` (12) and `radius.pill` (full) are built, as the plan decided.
- **Border widths:** `border.width.thin` (1) and `border.width.thick` (2), as `border-thin` and `border-thick`. Lock In's names stay, because `border-strong` is a border color.
- **Elevation:** `elevation.raised`, `elevation.overlay` and `elevation.modal`, from Lock In's small, large and extra-large shadows. The same shadows apply in every color mode; in dark mode the surface colors from 0040 show the levels. React Native gets the same box-shadow string, which React Native 0.76 and later read on both platforms.
- **Motion:** Lock In's durations (0, 120, 200, 320 ms) and easings (standard, enter, exit). On the web every duration drops to 0 when the device asks for reduced motion, and Tailwind's `duration-fast` follows. React Native gets ms.
- **Layering:** Lock In's set with sticky headers swapped below dropdowns: base 0, sticky 1000, dropdown 1100, overlay 1300, modal 1400, toast 1500, tooltip 1600.
- **Units:** spacing and sizes are rem on the web, like text. Radius, border widths and shadows stay px.
- **Density:** comfortable only. Compact comes with the first component that needs it, such as Data table.

## Consequences

- The phase 1 test token `space.1` is now the first spacing step.
- The naming check knows six more categories: size, radius, border, elevation, motion and layer.
- Tailwind's bare values, such as `z-10` and `duration-150`, still work. A lint rule against them waits for the CSS Modules raw-value check in phase 3.
- React Native components check the reduced motion setting themselves.
- The Figma sync does not carry these tokens yet. Adding them to the import is a change to 0046's procedure, with its own dry run.
