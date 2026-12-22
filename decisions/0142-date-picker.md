# 0142: Date picker is a typed field with a calendar beside it

Status: Accepted · Date: 2026-12-16

## Context

Date picker is the last of the 44 core components, and Gate 4 waits for it. It was held back on one question: whether to use each platform's native picker. The inventory asks for "typed entry allowed beside the calendar; native pickers on mobile". Lock In has no date picker. The native Storybook already installs `@react-native-community/datetimepicker` 9.2.1 (0061), but no published package depends on it.

People enter two kinds of date in VolleyXP: ones they know, such as a birthday, which are quickest to type, and ones they choose, such as an event's day, where the weekday matters.

What others found:

- GOV.UK says a calendar must never be the only way in: people can always type the date too.
- The browser's `<input type="date">` is a known problem for voice control users, in Adrian Roselli's and Graham Armfield's tests. There is also a report of VoiceOver on iOS not opening it in a React app. Much of this evidence is several years old, and reports on NVDA with Chrome are better.
- Roselli's plain text fields with checking tested well for known dates, and an informal test with Dragon went well too.

## Options considered

- **The native picker everywhere:** the browser's date input on the web, and the system's on iOS and Android. The least code, but the web's has the problems above and cannot be styled, and on iOS it has no plain text field.
- **A typed field only:** the most robust, but choosing a day by its weekday is hard.
- **A typed field with Squilp's own calendar on every platform:** one look and no dependency, but a calendar grid for VoiceOver and TalkBack has to be built and kept working by hand.
- **A typed field everywhere, with a calendar button:** Squilp's calendar on the web, where ARIA has a tested pattern for it, and the system's on iOS and Android, which people already know.

## Decision

The owner asked for the option that is best for accessibility and usability: **a typed field everywhere, with a calendar button beside it.**

- **The field comes first.** It is one text field in `Field`'s label, description and error, and the whole job can be done in it without opening the calendar. It is not the browser's date input.
- **Typing is forgiving.** It takes the locale's order, with or without leading zeros, and with slashes, dots, hyphens or spaces. Nothing is inserted or moved while typing. The expected order is always shown under the label as an example, never only as a placeholder. On leaving the field, a date it understands is written out with its month as a word, so a swapped day and month is easy to see. What it does not understand stays as typed, with an error that says how to fix it.
- **The calendar is a shortcut.** An Icon button with the `date` icon, named "Choose date for", the field's label and then the chosen date, opens it. Choosing a day fills the field and returns focus to the button.
  - **Web:** Squilp's own month grid in a Popover, following the ARIA date picker dialog pattern: arrow keys by day and week, Page Up and Page Down by month, Home and End within the week, and Escape to close. Each day is named in full with its weekday.
  - **iOS:** the system's inline calendar in a Sheet, with a Done button.
  - **Android:** the system's standard date dialog. The package's Material 3 dialog can also be typed into, but it needs a Material 3 theme in every app, and the field already takes typing.
- **The value** is a calendar date as text, `YYYY-MM-DD`, or `""`. It has no time or time zone, so a birthday never moves a day.
- **`min` and `max`** limit both the calendar and the typed date, and the error names the limit.
- **Dependency:** `@react-native-community/datetimepicker` becomes a peer dependency of `@squilp/react-native`, as `react-native-svg` is, and a dev dependency at 9.2.1, the version Expo SDK 58 pins. No dependency is added on the web. Dates use `Intl` (0053), with no date library.
- **Left out of the first version:** ranges, which are two Date pickers for now, and times.

## Consequences

- Every app that installs `@squilp/react-native` must install the date picker package too. It is native code, so an app outside Expo Go needs a new build. This goes in the changeset and the migration guide.
- The calendars look different on each platform. On Android the dialog takes its colors from the app's theme, not from Squilp's tokens.
- The web calendar is new code to test: keyboard, NVDA with Chrome, and VoiceOver with Safari on iOS. As a keyboard-heavy component it also needs the macOS VoiceOver pass before 1.0 (0024). Voice control is worth adding to its test script.
- The rest of the API follows Text field (0093). Two props are its own: `locale`, which defaults to the viewer's, and `autoComplete`, which takes only `off` and `bday`.
- If tests show that a system calendar does not work well with VoiceOver or TalkBack, the typed field still does the whole job while the calendar is replaced.
