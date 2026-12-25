# 0155: Tournament Home changes with the tournament's state, and prizes belong to events

Status: Accepted · Date: 2026-12-23

## Context

VolleyXP's tournament page lists its events and a description, and looks the same before, during and after the tournament. The owner asked for Tournament Home mockups that draw on start.gg and parry.gg. They are in the VolleyXP Figma file (0136), on desktop and phone. `Tournament.payouts` holds one set of prizes for the whole tournament, so prizes cannot show beside an event's winners. Nothing in the app reads or writes it yet.

## Options considered

- **Order of the page:** changing with the tournament's state; or fixed, which is simpler to build but leaves scores or results lower on the page.
- **Registering:** from Home and the event page; or from the event page only, which keeps Home simpler but adds a step.
- **Live matches on phones:** all of them stacked, which pushes everything else down; or two, with a link to the rest.
- **Which two:** the lowest court numbers; or one from each event, so no event is missing.
- **Where the link goes:** a list that expands in place, with no new page; or a page of the tournament's matches.
- **Prizes:** on the tournament, as now; or on each event.

## Decision

- **Home leads with what people come for:** the events and their open spots while registration is open, the matches being played while it is live, and each event's top three teams once it is completed.
- **Up next on Home is a list,** at every width. Upcoming matches have no scores to show, and Match cards would push the events further down on phones.
- **Each event on Home has its own Register button,** or Join the waitlist when it is full.
- **The event cards stay while the tournament is live,** below the matches. The badge changes from open spots to the event's status, Upcoming, Live or Completed, and View event is the only button. An upcoming event's card says when it starts.
- **Phones show two live matches,** one from each event: the match with the highest seed playing in it. With one event live, they are its two matches with the highest seeds. With three or more, they are the two highest seeds across the events, at most one match per event. A link to the tournament's matches page follows. Wider screens show them all.
- **Prizes belong to an event.** `payouts` moves from `Tournament` to `Event`, in the same shape. Home shows them on the event's card, and beside its winners once it is completed. An event without prizes shows nothing about them.

## Consequences

- VolleyXP needs a database migration, made in its repo with the page. It checks for saved tournament payouts before dropping the column.
- VolleyXP gains a matches page for each tournament. Its layout is decided in 0156.
- The banner, logo and organization name in the page's sidebar have no fields in the database yet.
