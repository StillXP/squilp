# 0148: Pool sheet and Standings table show where each team goes

Status: Accepted · Date: 2026-12-22

## Context

Once a pool is final, people want to know where each team goes next and to get there. Standings table marks the top teams with a "Playoffs" badge (0127), which says they go on but not where. The owner compared three ways to show a destination beside a team's name in Figma, and picked a Tag that is the link (0147), with "Eliminated" as a gray tag that goes nowhere. They asked for the same on Standings table.

## Options considered

- **Where the data lives:** a destination on each team, `{ label, tone?, href? }`, on both components; or a map from team id to destination passed beside the teams. On the team keeps one list for the app to build, as `href` and `crest` already are.
- **When Pool sheet shows them:** whenever given; or only once every match has a winner. Pool sheet holds the matches, so it can tell, and a pool in progress never shows a guess.
- **When Standings table shows them:** it has no matches, so it cannot tell when the pool is final. It shows what the app gives it.
- **Standings table's Playoffs badge:** kept beside a destination; or replaced by it. A destination says more than "Playoffs", and both would repeat.
- **Tone:** fixed by the component (success for every link); or the app's, so Gold and Silver can differ. Color is never the only cue: the words and the arrow carry it.

## Decision

- Both components take `destination?: { label, tone?, href? }` on each team, from one shared type in `@volleyxp/core`, and `onDestinationPress(teamId)`, called in place of following `href` for an app's own routing.
- The destination is Squilp's Tag, small, beside the name: a link with the forward arrow when it has `href`, which `onDestinationPress` can route in the app, named "Net Gains advances to Gold bracket" for screen readers; otherwise plain words that never press, such as "Eliminated". The tone is the app's, neutral by default.
- Pool sheet shows destinations only when every match has a winner. Standings table shows them when given, in place of the Playoffs badge for that team; the note under the table stays.
- On iOS and Android, Pool sheet's team name stays one element for screen readers, with the tag beside it as its own link.
- In Figma, both component sets gain `showDestinations`, off by default, and Standings table gains `showPlayoffs`. The Code Connect templates note that destinations are data on each team.

## Consequences

- The app decides each team's destination and its address; neither component knows the tournament's format.
- In the table, the row header reads the team's name and then its destination link, whose name says the team again. Screen reader tests decide whether that repeats too much.
- Both components need their screen reader tests rerun for destinations before they rely on them.
