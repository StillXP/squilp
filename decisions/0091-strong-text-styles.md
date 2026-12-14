# 0091: Strong text styles for bold words

Status: Accepted · Date: 2026-12-13

## Context

VolleyXP sets a match's winner in bold: the team name, the set count and each set it won. Components set text only through text styles (0071), and no text style was bold at body or caption size: the bold ones are display and the largest heading. 0088 used the label styles' medium weight instead, which was too close to regular to show the winner. The owner asked for a bold style.

## Options considered

- **Names for bold at body-md's and caption's sizes:**
  - a `strong` group, `strong/md` and `strong/sm` (the owner's choice);
  - `body/md-bold` and `caption-bold`, named after the style they come from;
  - `label/md-strong` and `label/sm-strong`, with the labels, whose sizes do not match.
- **Using a heading style** (`heading/xs`, semibold): no new style, but it is larger than the loser's name next to it.

## Decision

- **Two text styles in a new `strong` group:**
  - `text.strong.md`: `text.body.md` in `font.weight.bold`;
  - `text.strong.sm`: `text.caption` in `font.weight.bold`.

  They are for words that must stand out, such as a match's winner. They add to the locked foundations without changing them (0056). The web class names are `strong-md` and `strong-sm`.
- **MatchCard uses them:** `strong.md` for the winner's name and set count, and `strong.sm` for each set the winner took, on both platforms.
- **Text keeps its variants for now.** Offering `strong-md` and `strong-sm` as Text variants would change a Beta component's API, its Figma component and its Code Connect. That waits until a screen needs it.

This supersedes 0088's use of the label styles' weight for the winner.

## Consequences

- The library gets two more text styles from the sync script, and the snapshot is updated.
- Bold is no longer only for display text, and the typography page says so.
