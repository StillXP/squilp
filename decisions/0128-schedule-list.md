# 0128: Schedule list

Status: Accepted · Date: 2026-12-14

## Context

The product layer's Schedule list shows matches grouped by day, court or round, with group headings and list semantics (plan, VolleyXP product layer). The plan builds it from List and Tabs. Lock In and VolleyXP had no such part to rework.

## Options considered

- **Tabs:** one tab per group, such as each day; or one tab per grouping, Day, Court and Round, with every group shown under it. A tab per group hides the rest of the schedule, and a venue can have a dozen courts.
- **Rows:** Match card in each row; or List rows, with the teams as the title and the time, court and round as the description. List rows are denser and already link or press.
- **Times:** shown in the viewer's zone; or at the venue, with the zone named when the viewer's clock differs, as Squilp's formatting helpers do (0053).

## Decision

- **Props:** `matches` (`{ matchId, team1, team2, start, court?, round?, status, result?, href? }[]`), `groupings` (`day` by default, or any of `day`, `court` and `round`), `groupBy`/`defaultGroupBy`/`onGroupByChange`, `timeZone`, `headingLevel` (2 by default) and `onMatchPress`. Shared in `packages/volleyxp-core/src/schedule.ts`, with `scheduleGroups()` and `scheduleWords`.
- **Groups:** a heading (`heading.xs` at `headingLevel`) over a List named by it. Days and rounds come in time order, courts in natural order (Court 2 before Court 10), and matches with no court or round last, under "Court to be decided" or "Other matches". Matches are in time order inside each group.
- **Grouping:** with more than one in `groupings`, Tabs named "Group matches by" choose between them.
- **Rows:** a List row per match: "Dig Deep vs Net Gains VC", then the time and whichever of the court and round the grouping does not already say. A live match carries a Live badge, and a played one its result or Final. With `href` the row is a link; `onMatchPress` makes it a button.
- **Times:** at the venue, in `timeZone`, through `formatDate` and `formatTime`.
- **Figma:** its page in VolleyXP's file waits until the owner publishes the Squilp library with wave 4's components (0125).
- **Status:** Alpha until the Figma page and the owner's screen reader tests.

## Consequences

- A long schedule draws every row; paging or a FlatList waits for a real season's size.
- Filter bar (0129) narrows the matches before they reach the list.
