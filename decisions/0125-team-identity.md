# 0125: Team identity

Status: Accepted · Date: 2026-12-14

## Context

The product layer's Team identity is a team's crest and name, used across every VolleyXP page: in standings, schedules and match details (plan, VolleyXP product layer). The plan builds it from Avatar and Text. Lock In and VolleyXP had no such part to rework: VolleyXP wrote team names as plain text, and its other screens were not captured (case-study/before).

## Options considered

- **Crest:** Avatar's square shape (0112), which shows initials when there is no crest; or a new image part.
- **What it says:** the name alone; or the name and an optional detail line, such as the seed or the division.
- **Pressing it:** never, leaving links to the screen; or `href` and `onPress`, so the crest and the name are one target, as List's rows are (0116).
- **Figma:** build its page in VolleyXP's file now, from Avatar; or wait. The library in Figma was last published before wave 4, so Avatar cannot be placed in VolleyXP's file yet.

## Decision

- **Props:** `name`, `crest` (the image's address), `detail`, `size` (`sm`, `md` by default, `lg`), `href` and `onPress`. Shared in `packages/volleyxp-core/src/team.ts`.
- **Crest:** Squilp's Avatar, square and decorative, at the same size, because the name is written beside it.
- **Name and detail:** the name in `label.sm`, `label.md` or `label.lg`, the detail under it in `caption` or `body.sm` and `color.text.muted`. Both end in an ellipsis when there is no room, so it fits a table cell or a list row.
- **Pressing:** with `href` it is one link, with `onPress` one button. On the web the name underlines on hover and the focus ring is drawn outside it. On iOS and Android it tints `color.background.subtle.pressed`, and is named "name, detail".
- **Figma:** its page in VolleyXP's file waits until the owner publishes the Squilp library with wave 4's components. The other product parts' pages wait the same way.
- **Status:** Alpha until the Figma page and the owner's screen reader tests.

## Consequences

- Standings table, Schedule list and Match details can use it for every team.
- A team colour, beside the crest, waits for the theming question after 1.0 (decision 9).
