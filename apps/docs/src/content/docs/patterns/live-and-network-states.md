---
title: Live and network states
description: Scores that change during play, and what people see when the connection is slow, gone or failing.
---

## Overview

VolleyXP shows scores that change during play and is used in gyms with poor signal, so these states are a system pattern, not something each screen invents. Every data component supports them, and the scorekeeper app is where they are proven: a score entered offline is never lost, and the scorer always knows whether it has reached the server.

| State | What people see | What screen readers hear |
| --- | --- | --- |
| Live | A [Badge](/components/badge/) with `tone="live"` that says "Live" in words; scores update in place | Score changes, politely, at most once per point |
| Updating | The data stays, with a small [Spinner](/components/spinner/) by its heading; nothing moves | Nothing, unless it takes more than a few seconds |
| Stale | A note with the time of the last update, and a retry action | The note, when focus reaches the component |
| Offline | An [Alert](/components/alert/), `tone="warning"`, saying changes will sync later; actions that can wait in a queue stay on | Once when the connection drops, and once when it returns |
| Couldn't save | The change stays on screen, marked, with a retry action | Right away, assertively |

## Live

- Mark what is live with words: a Live badge, never a red dot alone.
- Update scores where they are. Never reload the list, move rows or take focus while people read.
- Announce score changes politely through a live region, at most once per point, from the one component that shows the score, so a page never announces the same point twice.
- When the match ends, the badge changes to "Final" and the announcements stop.

## Updating

- Keep what is on screen while new data loads. Show a small Spinner by the heading of the region that is updating, with a label such as "Updating standings".
- If the update takes longer than a few seconds, say so in the Spinner's label, so screen readers hear it.

## Stale

- When data has not updated for longer than it should, say when it last did, with [Data formatting](/foundations/data-formatting/)'s time: "Updated 7:42 PM".
- Offer "Refresh". Keep showing the data; stale is better than nothing.

## Offline

- Show one warning Alert at the top of the screen when the connection drops: "You're offline. Scores you enter will sync when you're back online."
- Keep actions on when they can wait in a queue, such as entering a score. Turn off only those that cannot, and say why in their description.
- Mark each change that is waiting, such as "Not sent yet" in muted text beside a score.
- When the connection returns, remove the Alert, send the queue in order, and confirm with a [Toast](/components/toast/): "Scores sent".

## Couldn't save

- Keep the change on screen. Never undo what people entered because it failed to save.
- Mark it with a danger message and a retry action beside it: "Couldn't save. Try again".
- Announce it right away, with an Alert that sets `announce`, or the field's own error.
- Retry by itself when the connection returns, and say when it worked.

## Accessibility

- Live and status changes are said in words, never color or motion alone.
- Polite announcements for scores, so they never cut off what a screen reader is saying; assertive only for a change that failed to save.
- Nothing moves focus or the scroll position while it updates.
