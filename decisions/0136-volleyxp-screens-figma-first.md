# 0136: VolleyXP's screens are designed in Figma, then built in VolleyXP's repo

Status: Accepted · Date: 2026-12-14

## Context

The plan redesigns VolleyXP's screens on Squilp, except the bracket, match card and match details, which are final (0134). Nothing said whether a screen is designed before it is built, or where the code changes are made.

## Options considered

- **Design:** in the VolleyXP Figma file first, from the Squilp library, then in code; straight in code, reviewed as screenshots; or all screens in Figma during phase 4, with the code left to phase 5.
- **Code:** branches and pull requests in VolleyXP's repo; a local clone whose diff the owner pushes; or no work in that repo yet.

## Decision

The owner chose Figma first, then code, with branches and pull requests in VolleyXP's repo.

- Each screen is laid out in the VolleyXP Figma file from Squilp's library and the product layer, as the Bracket page was (0092). The owner reviews it before it is built.
- The code goes to github.com/StillXP/volleyXP as pull requests that follow the migration guide's order, with the same rules as Squilp's: Conventional Commits and the owner merges.
- The first pull request moves the app to React 19 and swaps in Bracket, Match card and Match view. Those designs are final, so it needs no Figma review.

## Consequences

- A screen built from components the library has not published yet waits for them in Figma, as Stat tile and Schedule list do for Card and List.
- The Figma pages give the case study its before and after for each screen.
