# 0127: Standings table

Status: Accepted · Date: 2026-12-14

## Context

The product layer's Standings table shows a pool's standings: rank, record and set ratio, with the playoff line marked, not by color alone (plan, VolleyXP product layer). The plan builds it from Data table and Badge. Lock In and VolleyXP had no such part.

## Options considered

- **Order:** the table ranks the teams itself; or the app gives them in order. Tiebreakers differ between tournaments, such as head to head or points ratio, and the app already knows them.
- **The playoff line:** a line drawn under the last team that advances, which needs a new row hook in Data table; or a Playoffs badge on each team that advances and a note under the table.
- **Numbers:** written by the table; or by Squilp's formatting helpers, so records and ratios read the same on every screen (0053).

## Decision

- **Props:** `teams` (`{ teamId, name, crest?, href?, wins, losses, setsWon, setsLost, rank? }[]`, in standing order), `caption`, `hideCaption`, `advancing`, `query` and `onTeamPress`. Shared in `packages/volleyxp-core/src/standings.ts`, with `standingsRows()` and `standingsWords`.
- **Order and ranks:** the order the app gives. A team without `rank` takes its place in the list; a rank two teams share is written "T-3rd" and read "tied for 3rd".
- **Columns:** Rank, Team (Team identity, the row header), Played, Record ("4–0", read "4 wins, 0 losses", sorting by wins) and Set ratio ("2.50", or "MAX" when no set was lost). It opens sorted by rank, and people can sort by any column but Team.
- **Playoffs:** each team within `advancing` carries a success Badge, "Playoffs", with its icon, and a note under the table says how many teams reach them. No line is drawn, so Data table needs no new prop.
- **Formatting:** `@volleyxp/core` now depends on `@squilp/core` for its formatting helpers, as 0084 allows Squilp's packages.
- **Phones:** Data table's stacked cards (0124).
- **Figma:** its page in VolleyXP's file waits until the owner publishes the Squilp library with wave 4's components (0125).
- **Status:** Alpha until the Figma page and the owner's screen reader tests.

## Consequences

- A drawn playoff line can come later, if Data table gains a way to mark rows.
- Points columns, such as points for and against, can be added when VolleyXP's data has them.
