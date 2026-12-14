# 0114: Empty state

Status: Accepted · Date: 2026-12-14

## Context

The plan lists empty and error states as a pattern, and VolleyXP has many empty places: a division with no teams, a day with no matches, a search with no results. Lock In had no empty state; pages wrote their own sentence.

## Options considered

- **Title:** plain text; or a heading, so screen reader users find it by heading. A heading needs a level that fits the page.
- **Picture:** illustrations, which need assets and a decision of their own; or an icon from the set, large and muted.
- **Action:** any number of buttons; or one node, so the way forward is clear.

## Decision

- **Props:** `title`, `description`, `icon`, `action` and `headingLevel` (2 by default). Shared in `packages/core/src/components/empty-state.ts`.
- **Look:** centered, at most `size.overlay.md` wide: the icon at `size.icon.xl` in `color.text.muted`, the title as a Heading at `sm`, the description in muted Text, then the action.
- **Built from** Icon, Heading and Text on every platform.
- **Figma:** an Empty state set built by `packages/core/figma`, 2 Figma-only `screen` variants, with `title`, `description`, `showDescription`, `showIcon`, an exposed Icon and an `action` slot. Icon's Code Connect template now passes its `name` and `filled` to templates that hold it.
- **Status:** Alpha until the owner's screen reader tests.

## Consequences

- Illustrations can come later as a new prop, after a decision on assets.
- On iOS and Android a description that wraps is not centered line by line, as Text takes no alignment; a later Text change can add it.
