# 0090: Bracket cards are VolleyXP's fixed width, and lines meet their middle

Status: Accepted · Date: 2026-12-13

## Context

0088 let each round's cards grow to the widest name, so no name was cut short. In use, this drew rounds of different widths, unlike VolleyXP's even columns, and the owner asked to go back to VolleyXP's fixed 280px card with a trailing ellipsis for now. Squilp had no size near 280px, and components use tokens only.

Two drawing faults showed up at the same time.
- The lines met each slot at its middle. The status line under a card made that point lower than the middle of the teams, and the line into a match stopped short of the card, at the short id's inset.
- A highlighted team row's square corners painted over the card's rounded border.

## Options considered

- **The width:**
  - a new foundation token, `size.card.sm`, 280px (the owner's choice);
  - `size.overlay.sm`, 320px, out of its role;
  - a value kept in VolleyXP's packages, outside the tokens.
- **Lines at the middle of the teams:**
  - MatchCard leaves room above the teams as tall as the status line under them, so the teams sit in the middle of the card;
  - the lines move up by half the status line's height, which ties Bracket to the type scale and breaks if the line wraps.
- **The highlighted corners:** the frame clips its rows, which would also clip the short id across its edge on the web; or the first and last rows take the frame's inner radius.

## Decision

- **Fixed width:** Bracket draws every match card `size.card.sm` wide, a new token: "Cards in columns, such as a bracket's matches." It is additive under 0056. A name too long for the card ends in an ellipsis. Screen readers still get the whole name from the match's summary. On phones, where one round shows at a time, the card fills the width.
- **`centered` on MatchCard,** on both platforms. It leaves room above the teams as tall as the status line, so the teams sit in the middle of the card.
  - On the web it uses a grid with an empty first row as tall as the last.
  - React Native measures the status line.
  - Bracket sets it. Lines leave and reach each card at the middle of its teams, and the line into a match runs to the card's edge, under the short id.
- **Highlighted rows** on the web take the frame's inner radius (the control radius less the thick border) at their rounded corners. React Native's frame already clips its rows, because its short id sits outside the frame.

This supersedes 0088's card width that follows the round's widest card.

## Consequences

- `size.card.sm` needs a library sync and the snapshot updated.
- Names can be cut short on the card again. The match details show the teams' names at the dialog's width, but long names can still be cut there too.
- MatchCard has one more prop, `centered`, on both platforms.
