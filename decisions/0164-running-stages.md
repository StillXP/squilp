# 0164: Each stage is run from its own page, and the organizer confirms who moves on

Status: Accepted · Date: 2026-12-29

## Context

Once an event starts, someone has to enter scores, and teams have to reach the next stage. A canvas of several brackets is too small to work in.

## Options considered

- **Where scores go:** on the canvas; or on a page for each stage.
- **Switching stages:** a row of pills, which scrolls sideways on a big event; or a Select.
- **Moving teams on:** as soon as a stage finishes; or once the organizer confirms, so a wrong score can be fixed first.
- **Ranking a pool:** by sets first; or by matches first.

## Decision

- **A stage has its own page:** its teams to confirm, then what is on now and next, then its pools with standings or its bracket. A Select switches between stages, with a line that can't be chosen before each day's.
- **Scores are entered for the whole match** in one dialog, which refuses an impossible score and can record a forfeit. A winner can't change once a later match that depends on it has been scored.
- **The organizer confirms the teams before a stage's matches are made,** and can take that back until one starts.
- **A pool ranks by match wins,** where a draw is half of one, then set ratio, then point difference, then seed.
- **Teams enter the next stage by their place, then by pool order,** not by comparing records between pools. New pools keep teams from the same pool apart where they can.

## Consequences

- Play waits for the organizer between stages, so the dashboard says when it does (0168).
- A forfeited match looks like any other finished one on its Match card.
