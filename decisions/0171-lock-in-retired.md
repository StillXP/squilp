# 0171: Lock In is retired, and VolleyXP loads Inter itself

Status: Accepted · Date: 2026-12-29

Completes 0134.

## Context

The sign-in and sign-up pages were the last screens on Lock In, and nothing in VolleyXP imports it now. Its package also brought the Inter font, which Squilp names but leaves to each app to load.

## Options considered

- **`@fontsource-variable/inter`:** one package that holds only the font files, served from VolleyXP's own site. Squilp's docs site and Storybook load Inter this way.
- **Next.js's font loader:** no new package, but every build downloads the font from Google, so a build can fail when that does.

## Decision

- **Lock In is removed from VolleyXP:** its packages, the script that built them and its base styles, which the app now writes with Squilp's tokens.
- **VolleyXP's app takes `@fontsource-variable/inter` 5.3.1,** the version Squilp's own apps use.

## Consequences

- The plan's "Lock In is retired" (0134) is done. Its own repository stays as it is.
- The migration guide becomes a record of what replaced what, and says how new screens are built.
