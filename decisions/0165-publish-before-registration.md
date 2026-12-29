# 0165: Publishing an event is separate from opening its registration

Status: Accepted · Date: 2026-12-29

## Context

Visitors could see an event while its organizer was still setting it up, marked "Not open yet". The mockups hid it until registration opened, which left no way to announce an event early.

## Options considered

- **Show drafts,** as before.
- **Hide an event until registration opens.** One step, but nothing can be announced first.
- **Publish, then open registration,** as two steps. The owner asked for this.

## Decision

- **Draft:** only the organizer sees it. Its main button is Publish.
- **Published:** anyone can see it, marked "Not open yet". Its main button is Open registration, and it can be unpublished.
- **Once registration opens it stays public,** since teams may have signed up.
- **A tournament is listed once one of its events is published.**

## Consequences

- The event and tournament statuses gain `PUBLISHED`.
- A tournament with nothing published can still be opened by its link. Visitors see its name and details, without events.
