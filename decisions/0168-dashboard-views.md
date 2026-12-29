# 0168: The dashboard has an Organizing view and a Playing view

Status: Accepted · Date: 2026-12-29

Changes what the account in Site header (0158) holds.

## Context

The dashboard listed only the tournaments someone runs, so a player who signed in saw nothing. The owner wanted players to see their teams and past results.

## Options considered

- **Organizers and players:** one page with both, which gets long on a phone; or two views.
- **A result's place:** in a Badge; first in the row; at the end in plain words; or with a trophy for the top three.
- **Opening a result:** a button on each row; or the whole row.
- **What needs the organizer:** only teams waiting to be confirmed (0164); or also waitlists and missing courts.

## Decision

- **Two views in Tabs, Organizing and Playing,** on one account. Someone who has only done one sees no tabs. It opens on the view last used on that device.
- **Organizing** shows current tournaments with each event's progress, then past ones. New tournament is only here. "Needs you" marks an event whose teams wait to be confirmed.
- **Playing** shows the person's teams, then their results. A result has the date, division and teammates under the tournament's name, and ends in the place (0166) over the win-loss record. The row opens the division they played in.
- **Someone who has never organized** gets a "Run your own" card in place of the button.
- **The account picture in Site header opens a menu:** Your tournaments, light or dark mode, and Sign out.

## Consequences

- Results reach only players who joined their team in VolleyXP. Teams added by hand have no players recorded.
- Site header lays an invisible Icon button over the picture to open the menu. A trigger of its own can replace it, with `usePopoverTrigger` (0084).
