# 0084: VolleyXP's product layer and Bracket

Status: Accepted, match details and drawing superseded by 0088, where the product layer lives superseded by 0137 · Date: 2026-12-13

## Context

Roadmap row 50 rebuilds VolleyXP's Bracket on Squilp, with arrow keys and a round-by-round view on phones. 0004 puts volleyball parts in a product layer that versions apart from Squilp; 0029 gives it its own Figma file; 0032 keeps its files out of core. No package existed for it. The source is VolleyXP's `@volley/bracket`: the audit marked `bracket-model` Keep and Bracket, MatchCard and MatchView Rework. Its screenshots show the bracket cut off on phones and no keyboard path between matches. Its match details opened in a modal; the plan pairs Bracket with Card, Popover and Stack.

## Options considered

- **Packages:** one package with entry points for each platform; or three, mirroring Squilp's core, react and react-native split (0067).
- **The model:** rewrite it, or port it as it is.
- **Semantics on the web:** a grid of rounds; lists per round; or a tree, as the inventory asks.
- **Match details:** a modal, as in VolleyXP (Dialog and Sheet come in wave 3); or a Popover anchored to the match.
- **Layout:** VolleyXP's absolute positions from fixed card heights; or columns that split their height evenly among their matches.
- **Native styling:** reach into `@squilp/react-native`'s internals, or have it export the theme and color hook.

## Decision

- **Three private packages:** `@volleyxp/core` (the model, the view model, the shared props and the words), `@volleyxp/react` and `@volleyxp/react-native`. They are `private` and carry no changesets until the owner decides how VolleyXP's layer is published. They depend only on Squilp's packages and tokens. Squilp's Storybook apps load their stories, with `@squilp/react` and `@squilp/react-native` pointed at source so there is one copy of each component.
- **The model is ported unchanged** but for its status type (Keep). `bracketView()` builds what both platforms draw: rounds with byes kept as empty slots, each match's title, summary, winner and loser paths (ported from VolleyXP's Bracket), feeders and depth. `bracketMove()` decides where each key moves. Both have tests.
- **Web semantics:** a tree named "Bracket", one tree item per match with its depth from the final as `aria-level`, and one tab stop. Up and Down move within a round, Right to the match the winner plays next, Left to the first match that feeds it, Home and End to the ends. The keys follow the drawing, where the final is on the right, rather than ARIA's convention that Left goes to the parent. A match's name is a visually hidden summary; the drawn card is hidden from screen readers, so the name and the visible text do not compete.
- **Native:** each match is a button named by the same summary. React Native has no tree role and no arrow keys, so screen readers move through matches in order.
- **Details in a Popover**, anchored to the match, with where the winner and loser go and buttons to go to those matches. A match is a custom Popover trigger, so both Squilp packages now export `usePopoverTrigger`, and the web context gives `toggle` and the anchor to triggers that are not buttons. VolleyXP's video, share and close buttons become a Watch link, and Escape or a press outside.
- **Layout:** each column of a section stretches to the same height and splits it evenly among its slots, so each match sits midway between its feeders, whatever a card's height. Lines are borders on pseudo-elements on the web and on placed views on native. A bye keeps an invisible card so its slot is as tall as a match.
- **Phones:** below the medium size class of the bracket's own width (a container query on the web, its measured width on native), one round at a time with Previous round and Next round buttons and the round's name, announced politely.
- **Match card** is rebuilt on Squilp's tokens. The winner is bold, has a filled set count and is named "won", so the result never relies on color alone. Status is written out in `color.text.info`, `color.text.live` or `color.text.success`.
- **`@squilp/react-native` exports `theme`, `useColors` and their types**, so product layers style with semantic tokens, as the web reads them from CSS variables.
- **Words** are in `@volleyxp/core`, as Squilp's are in core (0053).
- **Status:** Alpha until the owner's screen reader tests and the VolleyXP Figma file's Bracket page.

## Consequences

- Row 50 is built in code. Match card, a separate inventory row, exists as Bracket's part; its live score announcements come with Match card's own row.
- Standings table, Schedule list and the rest of the product layer go in the same packages.
- The docs site has a VolleyXP section.
- VolleyXP's match detail sheet waits for Sheet in wave 3 if the app still wants it beside the Popover.
