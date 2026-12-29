# 0161: VolleyXP lays out its pages with CSS Modules and Squilp's tokens

Status: Accepted · Date: 2026-12-29

Replaces Tailwind for VolleyXP in 0013 and 0134. The Tailwind theme (0030) stays for other apps.

## Context

0013 and the migration guide (0134) said VolleyXP would lay out its pages with Tailwind and Squilp's theme. Its screens were redesigned one at a time, and each was built with CSS Modules and Squilp's CSS variables, as Squilp's and `@volleyxp/react`'s components are. No Tailwind was ever added. All its pages are now on Squilp, so the rule and the app disagree.

## Options considered

- **Keep CSS Modules and change the rule.** The app, the product layer and Squilp are written the same way, and nothing is restyled. Class names are not checked against the tokens unless lint does it.
- **Move the pages to Tailwind.** It follows 0013 and proves the theme in a real app, but every page is restyled with no change anyone sees.
- **Tailwind for new pages only.** Two ways to style one app, which is how Lock In became messy.

## Decision

- **VolleyXP's web app styles its pages with CSS Modules and Squilp's CSS variables,** with text in Squilp's text styles. It does not use Tailwind.
- **Squilp keeps its Tailwind theme** and its lint rules for any app that uses Tailwind.

## Consequences

- No app uses the Tailwind theme today, so only its own tests prove it.
- VolleyXP's raw-value check (0066) covers `@volleyxp/react` but not the app, which was to join once it had moved. Run on the app today, it finds 114 problems across its 21 stylesheets: mostly raw sizes, many of them layout widths no token fits, then text set without a text style and queries at widths that are not breakpoints. None is a raw color. Bringing the app under the check needs its own change in VolleyXP's repo.
- `AGENTS.md`, the plan and the migration guide now say this.
