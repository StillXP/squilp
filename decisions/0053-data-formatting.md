# 0053: The data formatting helpers

Status: Accepted · Date: 2026-12-07

## Context

The plan's Data formatting section sets the rules for set scores, match results, records, set ratios, rankings, dates, times and relative time, and puts the helpers in `@squilp/core`. It left open what formats dates, what screen readers hear, the set ratio of a team that has lost no sets, and how long an event counts as recent.

## Options considered

- Dates: the `Intl` built into JavaScript, or a date library such as date-fns.
- Screen readers: each helper returns text and a label, or separate label helpers.
- No sets lost: MAX, ∞ or a dash.
- Recent: live events always relative and finished ones for a set time, or one rule for both.

## Decision

- **Dates and times:** `Intl`, with no dependency. Browsers, Node and Hermes have it, with time zones. Times show in the venue's zone, which is named only when the viewer's clock shows another time.
- **Screen readers:** every helper returns `{ text, label }`, such as `25–19` and `25 to 19`, so a component cannot forget the label.
- **No sets lost:** MAX, as volleyball standings show it. A team with no sets played shows a dash.
- **Recent:** a live event is always relative; a finished one for its first 60 minutes, then its exact date and time. Relative time and ordinals are worked out in the helpers, in short English ("12 min ago", "3rd"), because `Intl.RelativeTimeFormat` and `Intl.PluralRules` are not certain on every React Native engine.
- **Language:** words are English for now, as VolleyXP launches in English. Helpers whose output already depends on the locale take a `locale`; the others can gain one later without changing their API.

## Consequences

- Components show `text` and pass `label` to screen readers; Match card, Standings and Bracket use these instead of formatting data themselves.
- Translation means replacing the English words in one file.
- The React Native app should check that Hermes formats dates and time zones the same way when it first uses them.
