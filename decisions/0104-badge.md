# 0104: Badge

Status: Accepted · Date: 2026-12-14

## Context

Badge labels a status in one or two words: "Final" or "Live" on a Match card, "Clinched" in the Standings table. Lock In's Tag did this and also took a remove button for filters; the audit reworks Tag. Squilp's plan has both Badge (Feedback) and Tag (Data display).

## Options considered

- **One component** for status and removable filters, as Lock In's Tag; or **two**: Badge for status, never interactive, and Tag for labels people pick or remove.
- **Variants:** Lock In's subtle, solid and outline; or subtle and solid only. Outline adds a third look with no use in VolleyXP.
- **Hiding the status icon:** `icon={false}`, as one prop; or `showIcon`, a boolean matching Figma's property.

## Decision

- **Two components.** Badge is plain text, never focusable; Tag, in wave 4, keeps the remove button.
- **Props:** `children` (the words), `tone` (`neutral`, `accent`, `info`, `success`, `warning`, `danger`, `live`; neutral by default), `variant` (`subtle` by default, `solid`), `size` (`sm`, `md` by default), `icon` and `showIcon` (true). Shared types and `badgeIcons` live in `packages/core/src/components/badge.ts`.
- **Not color alone:** info, success, warning and danger show their icon (`info`, `success`, `warning`, `error`) before the words, as Lock In's Tag did. live says "Live" in words (plan, Live). The icon is decorative.
- **Colors:** subtle uses the tone's `-subtle` background and its text color; solid the tone's background and `on-` color. accent subtle uses `text.on-accent-subtle`; live subtle and neutral use `background.subtle`. Neutral has no fill color, so its solid badge is outlined in `border.strong`. A transparent thin border keeps every edge in forced colors.
- **Figma:** a Badge set built by `packages/core/figma`, 28 variants by tone, variant and size, with `label` and `showIcon`.
- **Status:** Alpha until the owner's screen reader tests.

## Consequences

- Match card and Standings table can use Badge for their states.
- Tag, in wave 4, will share Badge's tones and look, adding a remove button.
