# 0163: Organizers edit a tournament in sections, and courts belong to the venue

Status: Accepted · Date: 2026-12-29

## Context

With the format on its own canvas (0162), the rest of a tournament and its events needed places to be edited. VolleyXP could already store venues with courts, but no screen used them.

## Options considered

- **Tournament details:** apart from Tournament Home; or part of it, since both are forms about the same page.
- **A preview:** the page beside the form; or only the Preview tab the description's editor has (0150).
- **Courts:** saved with the tournament; or with the venue, to use again.
- **Choosing an event's courts:** inside each event; or in one table of courts and events, which shows overlaps.
- **A stream's court:** none; or one it can be linked to.
- **Moving a team up the waitlist:** in order only; or in any order the organizer likes.

## Decision

- **A tournament has four sections:** Tournament Home, Events, Courts and Live Streams. **An event has four:** Format, Registration, Prizes and Details. The frame looks like the public page's: Site header, then a sidebar, or a Top app bar on phones.
- **A venue is picked from the organizer's saved ones,** or added, and brings its courts. Renaming a court changes it everywhere; removing one only takes it out of this tournament. The venue locks once matches start.
- **Courts is a table** with a row for each court and a column for each event. An event starts with all of the tournament's courts, and a stage with all of its event's. Once play starts they can gain courts, not lose them.
- **A stream covers the whole tournament or one court,** and a court has at most one.
- **Registration is a Data table** with the seed first. Organizers can add and remove teams and type seeds until matches are made. A second table shows the waitlist, which always moves in order.
- **A prize is cash or something else,** such as medals.

## Consequences

- A page to manage venues, opening hours for courts, and the schedule are still to be designed. Until matches have courts, visitors do not see a court's stream on its match.
- Checked-in, paid and seeding points can join the team table later, to the right.
