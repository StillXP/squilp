# 0154: Data table pins its row-header column and drops empty lines from phone cards

Status: Accepted · Date: 2026-12-23

## Context

Pool sheet (0146) is Data table with a column for each opponent, so an 8-team pool is wider than most screens. Two gaps showed up:

- On the web, Pool sheet pinned its own Team column with CSS. That column needed a fill to cover the results scrolling under it. Data table has no surface of its own, so Pool sheet used `color.background.page`, which doesn't match when the sheet sits on a Card.
- On phones, each team's card listed a line for the team's own empty cell. Data table had no way to leave a cell out of a card.

## Options considered

**The pinned column's fill:**
- **`color.background.page`,** as Pool sheet did. It's wrong on any other surface.
- **Inherit the fill from the nearest surface.** CSS can only inherit from the parent element, so any wrapper between a Card and the table would break it.
- **Give the table its own surface, `color.background.raised`,** as a Card has. Every Data table changes a little: in light mode it turns white on the grey page, and in dark mode it's a step lighter than the page.

**Native pinning:**
- **Two side-by-side parts:** a fixed column and a scrolling part. Screen readers would then read down the column instead of across each row.
- **Shift the first cell of each row by the scroll offset.** Rows stay whole, but Data table would have to own the sideways scroll and know each column's minimum width, which means a new prop on both platforms.
- **Leave native for now.**

## Decision

- On the web, when the first column is the row header, it stays in place while the table scrolls sideways. When rows have checkboxes, the checkbox column stays in place too, and so does the caption. No new prop.
- The table sits on `color.background.raised`, in code and in Figma. Phone cards keep the page behind them.
- A `cell` that gives `null` (or `undefined` or `false`) leaves its line out of the phone card, on all three platforms. The table layout still shows an empty cell.
- Native pinning waits. It needs a column width prop, which is its own decision.

## Consequences

- Pool sheet can drop its own pinning CSS once VolleyXP moves to this release. It keeps its divider line.
- Every web Data table's Chromatic snapshot changes, because of the new surface.
- On tablets, Pool sheet's Team column still scrolls away with the results.
