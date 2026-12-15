# 0126: Stat tile

Status: Accepted · Date: 2026-12-14

## Context

The product layer's Stat tile shows one figure with its label, such as a team's matches won, and it is a promotion candidate (plan, VolleyXP product layer). The plan builds it from Card and Text. Lock In and VolleyXP had no such part.

## Options considered

- **Trend:** an arrow icon, which would add icons to the map and to the library in Figma; or the change written out with its sign, such as "+3 since last week", tinted by tone.
- **Tone:** worked out from the sign; or given. A rise is not always good: a lower rank number is better.
- **Reading it:** the label and the figure as separate lines; or one sentence that reads them together, as the inventory asks.

## Decision

- **Props:** `label`, `value`, `valueLabel`, `detail`, `change` (`{ text, label?, tone? }`, tone `positive`, `negative` or `neutral` by default), `href` and `onPress`. Shared in `packages/volleyxp-core/src/stat.ts`, with `describeStat()`.
- **Drawing:** a Card holding the label in `label.md` and `color.text.muted`, the figure in `heading.xl` with tabular figures, the detail in `body.sm`, and the change in `label.sm`: `color.text.success` when positive, `color.text.danger` when negative, muted when neutral.
- **No arrows:** the change is written with its sign, so it never relies on color and needs no new icons.
- **Reading it:** `describeStat()` makes one sentence, such as "Matches won: 9, of 12 played, up 3 since last week". On the web the drawn text is hidden from screen readers beside a visually hidden sentence; on iOS and Android the sentence labels the tile, or names the card when it is pressable.
- **Pressing:** as Card's: with `href` one link, with `onPress` one button.
- **Figma:** its page in VolleyXP's file waits until the owner publishes the Squilp library with wave 4's components (0125).
- **Status:** Alpha until the Figma page and the owner's screen reader tests.

## Consequences

- Charts after 1.0 can build on it.
- When a second product needs it, it is promoted to core through a proposal.
