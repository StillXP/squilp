# 0162: An event's format is a set of stages, linked on a canvas

Status: Accepted · Date: 2026-12-29

## Context

VolleyXP could make one bracket for an event. Real tournaments play pools, then send teams to Gold and Silver brackets, sometimes over several days and with a different match format in each round. The owner worked this out in a prototype and the Event editor mockups (0136).

## Options considered

- **What the canvas holds:** registration, prizes and stages together, as first drawn; or only the pools and brackets, with the rest as ordinary forms.
- **Seeing a stage's matches:** a more detailed view as you zoom in; or a button that opens the stage in place.
- **Clicking a stage:** open it; or open its settings. Both were tried.
- **Pools:** the number of pools; or the most teams in one, so nobody does the division.
- **Team limit:** optional, with a number of teams to plan for; or required. Both were tried.
- **Match format:** one for the event; or one for each stage that brackets can change by side and by round.
- **Building the canvas:** a library such as React Flow; or our own, since stages are placed automatically and little of a library would be used.

## Decision

- **An event has stages:** pools, round robin, single or double elimination. A link sends the teams that finish in a place to a later stage, never to one in the same round or an earlier one.
- **The canvas holds only stages.** They are placed automatically, by day and by the order they are played. Phones show them as a list.
- **Clicking a stage opens its settings;** its arrow opens or closes its matches. Shift-click selects several stages to edit what they share, on a wide screen only.
- **Pools are set by the most teams in one,** from 2 to 8. The number of pools follows.
- **The team limit is required.**
- **A stage has a day only when its event lasts more than one.**
- **Match format belongs to the stage.** A double elimination can play its losers bracket differently, and any bracket can change from a round on, counted back from the final. Pools can also play two sets that are both always played, so a match can end 1–1.
- **A format can be saved as a template,** personal to whoever saved it. It keeps the stages, links, match formats, days, team size and team limit, not the teams, prizes or courts.
- **Changes save as they are made,** and Undo takes them back. Once matches are made, the format is locked, apart from each stage's name and courts.
- **We built the canvas ourselves,** with no new dependency.

## Consequences

- Sharing templates waits for organizations with several admins.
- A second grand final, when the losers bracket's team wins the first, is not offered.
- In double elimination, teams can meet again early in the losers bracket. The owner has not decided on a fix.
