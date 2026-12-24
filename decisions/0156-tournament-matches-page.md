# 0156: A tournament's matches page is ordered by time, with a titled Match card for every match

Status: Accepted · Date: 2026-12-24

## Context

Tournament Home links to a page of all the tournament's matches (0155). Layouts were drawn in the VolleyXP Figma file (0136), on desktop and phone.

The page mixes events and rounds, and a Match card names neither: in a bracket, the bracket does. VolleyXP's original Match card had a title above the teams, such as "WB 1 - Quarterfinal 1".

## Options considered

- **Order:** by time, which suits finding a match or a result; or by court, which suits people at the venue, but as drawn it leaves out finished matches and gets long on phones.
- **Matches:** List rows for upcoming and finished matches, which are shorter; Match cards for live and finished matches with rows for upcoming ones; or a Match card for every match, which shows seeds, match numbers and set scores, and looks the same before, during and after play. Cards make the page longer.
- **Event and round:** in the card's footer, where long names do not fit beside the status and court; or in a title above the teams, as the original had.
- **One known team in Figma:** more variants of Match card; or a component for one team's row, as the code has, which covers every pairing but moves the teams' text properties off the card.

## Decision

- **The page is ordered by time:** Playing now, Up next, then Finished, with upcoming and finished matches grouped by start time.
- **Every match is a Match card.** On phones the card fills the width, as in a bracket (0090), and Finished shows the latest three matches, then a button that shows them all.
- **Match card gains an optional title above the teams:** the event and the round, such as "Men's · Winners semifinal". It is 14px, in the main text color. The matches page and Tournament Home's live matches show it. A bracket leaves it out.
- **Each side of an upcoming match is known or awaited on its own.** A known team shows its name and seed beside "Winner of L5" for a team still to come.
- **In Figma, Match card is made of two Match team rows.** A row's State is Known, Awaited, Playing, Won or Lost, and it holds the name, seed and scores. Match card keeps only Status as a variant.
- **A search by team, and filters by event and by day,** narrow every section.
- **The tournament's sidebar gains a Matches item,** between Events and Teams.

## Consequences

- The page and the card's title are built in VolleyXP's repo. The card in code already takes each side as known or awaited on its own.
- Cards placed before this change lose their teams' text when they take the library update, so it is written back into their rows.
- Match card's Code Connect template in VolleyXP's repo reads the old properties. It must read the rows, and the title, when the library is published.
- Figma can now show pairings the code never draws, such as two winners.
- A view by court is not part of this. It could be added later with its own decision.
