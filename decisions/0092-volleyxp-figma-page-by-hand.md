# 0092: VolleyXP's Bracket page in Figma is built by hand from the library

Status: Accepted, which file the pages live in superseded by 0137 · Date: 2026-12-13

## Context

0084 keeps Bracket at Alpha until the owner's screen reader tests and a Bracket page in VolleyXP's Figma file (0029). That page held screenshots of the first rebuild, because the Squilp library was not yet published to the team. Its notes said Bracket and Match card would be rebuilt there by a generated script, as the library's pages are (0072). Now the library is published, with the variables, text styles and icon the redesign needs (0088, 0090, 0091). 0072's generator works from Squilp's component metadata, and the product layer has none.

## Options considered

- **Built by hand from the library:** a Match card component set and examples bound to the library's variables, text styles, effect styles, Button and Icon. Quick, with no new code, but it must be kept in step with MatchCard, Bracket and MatchView by hand.
- **A generator in the product layer,** like 0072's: no drift, but it needs metadata files and a script for three parts and one page.
- **Screenshots only:** no work, but designers cannot use them, and the page would not meet 0084.

## Decision

- **Built by hand from the library.** The page has:
  - its Docs frame;
  - a Match card component set: status Completed, Live or Upcoming, teams Known or Placeholders, and text properties for the teams, seeds, short id and the court and time. "Show id and status" turns the short id and footer off, as MatchView shows the score;
  - a single elimination example drawn from Match card instances, with lines that meet each card's middle (0090);
  - the match details as a dialog, from library Button and Icon instances.

  Every color, size, space, radius, border and type value is bound to a library variable or style. The one exception is placeholder names, which are set in italic over `body/md`, as the code does; no text style is italic.
- **The screenshots stay** in a "Before the redesign" section, for the case study.
- **A generator waits** until the product layer has more parts than Bracket's three, or the page drifts from the code.

## Consequences

- This meets 0084's Figma condition. Bracket now needs only the owner's screen reader tests to reach Beta.
- A change to MatchCard, Bracket or MatchView must update the Figma page in the same pull request.
- The page has no Code Connect: the product layer's components are not in the Squilp library and its Code Connect setup.
