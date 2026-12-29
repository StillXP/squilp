# 0134: The VolleyXP migration guide

Status: Accepted, Tailwind superseded by 0161 · Date: 2026-12-14

## Context

The plan says VolleyXP's screens move to Squilp following a written migration guide, and that the app moves off styled-components to Squilp's components and Tailwind. Nothing said where the guide lives or what it is written from.

## Options considered

- **Where:** a page in the docs site's VolleyXP section, next to the product layer it points to; a Markdown file in VolleyXP's own repo; or a page in `docs/`, read only by people in this repo.

## Decision

The owner chose the docs site.

- **The page** is `volleyxp/migration-guide` and comes first in the VolleyXP section.
- **Written from VolleyXP's code** at github.com/StillXP/volleyXP: every Lock In component and `cssVars` token the app imports has a row saying what replaces it, with what changes in its props.
- **Redesign, not port.** As the plan says, only the bracket, match card and match details are kept, through `@volleyxp/react`. Other screens are redesigned with Squilp's components and patterns, in an order the guide sets.
- **The examples are checked** with the eval set's graders (0133): only Squilp, `check_usage`, lint, typecheck and axe.

## Consequences

- When a component or token is renamed, its row in the guide changes with it.
- Lock In is retired when a search of the app finds no `@lockin/` or `styled-components` import.
