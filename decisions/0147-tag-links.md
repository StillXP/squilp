# 0147: Tag can be a link or a button

Status: Accepted · Date: 2026-12-22

## Context

VolleyXP's Pool sheet (VolleyXP's 0146) shows a result beside each team once the pool is final, like Standings table's "Playoffs" badge: where the team goes next, "Gold bracket" or "Silver bracket", or "Eliminated". The owner wants that result to take people to the team's destination. 0104 keeps Badge a status that is never interactive, and Tag (0113) is the pill with a pressable part, its remove button, but it cannot be a link.

## Options considered

The owner compared three in Figma, on a finished pool in the table and on phone cards:

- **A. The tag is the link:** the whole pill goes to the destination, with the forward arrow in place of the status icon. One thing per team and one tab stop, closest to "Playoffs". It needs new props on Tag.
- **B. A badge, then an arrow Icon button:** built from today's parts, but two things per team and a second tab stop, and the team's row wraps sooner.
- **C. A Link after the name, no pill:** built from today's parts, but the result stands out less, and tone cannot show Gold from Silver.

For A: on Badge, which 0104 keeps static; or on Tag, already the pill people press.

## Decision

A, on Tag. Tag takes Link's and Card's props (0080, 0081):

- **`href`** makes the whole tag one link, an `a` on the web, a pressable with the link role on iOS and Android, which opens `href` with the system's handler.
- **`onPress`** with `href` replaces following it, for an app's own routing, and a click with a modifier key still opens `href` on the web. Alone, it makes the tag a button.
- **`label`** names it for screen readers when the words need more around them, such as "Net Gains advances to Gold bracket" for a tag beside the team's name. It keeps the words, so voice control can say them (WCAG 2.5.3).
- A link or button tag shows the forward arrow in place of the status icon, so it never relies on color, and `icon` can still replace it. It outlines in `color.border.strong` on hover or press, and its target reaches `size.target.min` above and below without changing its height (WCAG 2.5.8).
- `onRemove` is ignored on a link or button tag: a link cannot hold a button.

A result that goes nowhere, such as "Eliminated", stays a plain tag, in the neutral tone: gray, not red, which says error in Squilp and would repeat the row's red losses.

In Figma, Tag gains a `link` variant property: on, the forward arrow replaces the status icon and the remove icon hides. Code Connect writes `href` for it.

## Consequences

- Tag has a second job, a result that goes somewhere, alongside a filter. Badge stays a status that never presses.
- The link and button forms need the screen reader tests 0113 recorded for the remove button, before VolleyXP's Pool sheet relies on them.
- Tag's Figma set doubles, from 14 variants to 28.
