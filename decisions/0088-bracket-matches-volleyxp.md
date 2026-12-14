# 0088: Bracket matches VolleyXP's design, with MatchView for details

Status: Accepted, card width superseded by 0090 and the winner's weight by 0091 · Date: 2026-12-13

## Context

0084 rebuilt VolleyXP's Bracket on Squilp but drew it in Squilp's own way, and opened match details in a Popover. The before notes (`case-study/before/NOTES.md`) say VolleyXP's bracket and match detail designs are final and Squilp rebuilds them to match. The owner found the rebuilt Bracket too different from the original and asked for it to be copied or matched as closely as possible. The original is VolleyXP's `@volley/bracket` (Bracket, MatchCard, MatchView) and its Figma Bracket page. VolleyXP's details open in a centered dialog on desktop and a sheet on phones. Squilp's Dialog and Sheet come in wave 3.

## Options considered

- **Match details:**
  - a dialog in VolleyXP's own packages, a native `<dialog>` on the web and a Modal on React Native;
  - Squilp's Dialog and Sheet built ahead of wave 3;
  - the Popover kept and restyled.
- **The highlighted line color:** an existing token used out of its role, or a new `color.border.success`.
- **The dialog's width:** `size.overlay.sm` (320), too narrow for the path cards; or a new `size.overlay.md`.
- **Card width:** VolleyXP's fixed 280px, which cuts long names short; or the width of a round's widest card.

## Decision

- **MatchView in VolleyXP's packages (the owner's choice).**
  - **On the web,** a modal `<dialog>`: the browser keeps focus inside it and makes the page behind it inert. It takes focus itself when it opens, as VolleyXP's did. Escape, Close or a press on the backdrop closes it, and focus goes back to the match.
  - **On React Native,** a sheet: a page sheet on iOS and full screen on Android, closed by the back button or the escape gesture.
  - **What it shows,** as VolleyXP did:
    - the section, the match name and the status;
    - the score;
    - the time and court;
    - bracket paths: gray cards before the result, and after it a green card for the winner and a red one for the loser, each named for its team ("Lopez/Reyes advance to"), with View to move the details to that match;
    - Watch live, Watch replay or Video unavailable, then Share and Close.
  - Bracket's `renderMatchActions` puts content under the score, as VolleyXP's did.
  - Squilp's Dialog and Sheet will take over its frame in wave 3. This supersedes 0084's Popover for match details.
- **The drawing follows VolleyXP:**
  - dashed lines;
  - a thick card frame, square at the start;
  - a square short id;
  - set scores in aligned columns;
  - a square, filled set count for the winner, whose name and won sets take the label styles' heavier weight (VolleyXP's bold, through text styles as 0071 asks);
  - italic placeholders;
  - status and round names in capitals (0043 puts capitals in the component);
  - the grand final at the end of the winners' row, fed straight from the winners final, with no section headings.
- **The team path on the web:** the pointer on a team highlights its rows in every match it plays: green where it won, red where it lost, gray before the result. The lines of the matches it won turn solid in `color.border.success`, the thick border width. It adds to what the cards say, so it needs no keyboard equivalent. `@volleyxp/core`'s `bracketView` now lists each team's wins. MatchCard takes `highlightedTeamId` on both platforms.
- **"Final" as a status is now "Completed",** as in VolleyXP.
- **New tokens and an icon:**
  - `color.border.success` (green 700, 400 in dark mode and 800 in high contrast, listed with the other borders that need 3:1);
  - `size.overlay.md` (448);
  - the `location` icon (Material Symbols `location_on`) for the court row.
  These add to the locked foundations without changing them (0056).
- **What stays from 0084:**
  - arrow keys and the tree on the web;
  - one round at a time on phones, which fixes the original's cut-off columns;
  - names from the screen reader summary;
  - card width that follows the round's widest card, so names are never cut short.

## Consequences

- The tokens and the icon need a library sync and the Icons and Icon scripts rerun before the release, with the snapshot updated.
- The native MatchView draws its path icons from the icon map with `react-native-svg`, because Icon's color roles have no on-color. If more product parts need this, Icon could take `on-success` and `on-danger`.
- The page behind the web dialog is dimmed by the browser's default backdrop until Squilp has a scrim token, which wave 3's Dialog needs anyway.
- VolleyXP's Figma Bracket page should be rebuilt to match, now that the library is published to the team.
