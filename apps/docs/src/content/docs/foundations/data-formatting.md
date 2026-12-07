---
title: Data formatting
description: Shared rules and helpers for scores, records, rankings, dates and times.
---

## Overview

Scores, records and times look the same on every screen and platform because they come from shared helpers in `@squilp/core`, not from each component. Every helper returns two things: the **text** to show, and a **label** for screen readers, which read "25–19" as "25 dash 19" or drop the dash.

## Rules

| Data | Rule | Shows | Screen readers hear |
| --- | --- | --- | --- |
| Set scores | Winner's score first, with an en dash | 25–19 | 25 to 19 |
| Match result | Sets won, then each set from the winner's side | 2–1: 25–19, 22–25, 15–11 | 2 sets to 1: 25 to 19, 22 to 25, 15 to 11 |
| Records | Wins–losses | 7–2 | 7 wins, 2 losses |
| Set ratio | Sets won divided by sets lost, to two decimals | 2.33 | 2.33 |
| | No sets lost | MAX | no sets lost |
| | No sets played | – | no sets played |
| Rankings | Ordinal, with ties marked | T-3rd | tied for 3rd |
| Dates | The viewer's locale format | Tue, Jun 30, 2026 | Tue, Jun 30, 2026 |
| Times | At the venue, with its time zone named when the viewer's clock differs | 7:00 PM CDT | 7:00 PM Central Daylight Time |
| Relative time | Only for live or recent events | 12 min ago | 12 minutes ago, 7:00 PM |

A live event always shows relative time. A finished event shows it for its first 60 minutes, then its exact date and time.

## Usage

- Never format a score, record, rank, date or time inside a component. Call the helper.
- Always show `text` and give `label` to screen readers.
- Pass the venue's time zone, such as `America/Chicago`, for anything that happens at a place.
- Scores use tabular figures, so they line up in columns (see Typography).
- Words are English for now, as VolleyXP launches in English.

## Platforms

- **Shared logic:** `formatSetScore`, `formatMatchResult`, `formatRecord`, `formatSetRatio`, `formatRank`, `formatDate`, `formatTime`, `formatDateTime` and `formatRelativeTime` from `@squilp/core`, the same on web and React Native.
- **Web:** put `label` in `aria-label`, or in visually hidden text beside the shown text.
- **React Native:** put `label` in `accessibilityLabel`.

## Accessibility

- Every score, record and rank has a spoken label, so screen readers never read dashes or abbreviations.
- Relative time always includes the exact time in its label.
