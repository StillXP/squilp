# 0146: Pool sheet

Status: Accepted · Date: 2026-12-22

## Context

The owner's designs for VolleyXP's pool pages show a pool sheet: a grid with a row and a column for each team in the pool, and the match between two teams where they cross, as on a paper pool sheet. Green and red cells show who won. It was not in the product layer's inventory (plan, VolleyXP product layer), and Lock In and VolleyXP had no such part. Standings table (0127) shows where teams finish; the sheet shows each match.

## Options considered

- **Where it lives:** a product layer component on web and React Native, with a Figma component and Code Connect; or built inside the app's pools page, which is quicker but leaves the scorekeeper and Figma without it.
- **Showing the result beyond color (WCAG 1.4.1):** the score only, from the row team's side; or a check or cross icon beside the score, with a sentence for screen readers.
- **Phones, where four to six columns don't fit:** a card per team listing its matches; the grid scrolling sideways with the team column fixed; or the pool's matches in playing order, as Schedule list shows them.
- **Each match twice:** keep both halves of the grid, so each row is a team's whole record; or fill one half, so each match shows once.

## Decision

The owner chose the first option of each.

- **Inventory:** Pool sheet joins the product layer, beside Standings table, built from Data table and Icon.
- **Props:** `teams` (`{ teamId, name, seed? }[]`, in seed order), `matches` (`{ matchId, team1Id, team2Id, status, sets?, forfeitWinnerId?, detail? }[]`), `caption`, `hideCaption` and `onMatchPress`. Shared in VolleyXP's `packages/core/src/pool.ts`, with `poolSheetRows()` and `poolSheetWords`.
- **Cells:** each is the row team's match against the column team, from the row team's side. A one-set match shows its points ("15–21"), a longer one the sets won ("2–1"). A win has a check on a success surface, a loss a cross on a danger surface; live, upcoming, not scheduled and the team's own cell are their own states. A forfeit says "Forfeit".
- **Screen readers:** each result is one sentence, such as "Dig Deep lost to Sandstorm, 15 to 21", with the shown score and icon hidden from them. A seed is read "seed 1".
- **Both halves:** every match shows twice, once in each team's row.
- **Phones:** Data table's stacked cards (0124): each team is a card of its matches. The team's own empty cell is still listed in its card, since Data table can't leave out one cell of one row.
- **onMatchPress:** makes each result a button that opens the match, as Bracket's do.
- **Figma:** a Pool sheet page in the Squilp library, with a Pool match component set for the cells and a Pool sheet set, layout table or stacked.
- **Status:** Alpha until the owner's screen reader tests.

## Consequences

- Data table needed a fix: on narrow screens its caption shrank to its longest word when no sort buttons sat beside it. Fixed in `@squilp/react`; Pool sheet carries the same fix until VolleyXP moves to the release with it.
- If teams' own cells in the phone cards prove confusing, Data table could gain a way to leave a cell out of a row's card.
- A team's crest can join the row header when VolleyXP's pools have crests, through Team identity.
