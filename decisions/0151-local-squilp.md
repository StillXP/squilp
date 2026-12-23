# 0151: VolleyXP develops against a local Squilp, and Squilp releases in batches

Status: Accepted · Date: 2026-12-22

## Context

VolleyXP takes Squilp from npm (0137). Each Squilp change it needs, such as Text area's ref (0149), meant a release, four npm approvals and an upgrade before VolleyXP could use it, and the owner, the one developer, found that too slow while building both.

## Options considered

- **A local link, switched on and off, with releases in batches:** VolleyXP uses a Squilp clone beside it while developing; Squilp releases when VolleyXP has something to merge that needs it. Some setup, and two copies of React to keep apart.
- **Batches only:** no link, so VolleyXP work that needs new Squilp code waits for each batch.
- **Automatic prereleases:** each still needs the npm approvals.
- **Squilp from GitHub in CI and on Vercel:** no release needed, but VolleyXP would ship Squilp code without a version, and a broken Squilp main would break its builds.
- **One repo again:** reverses 0137.

## Decision

- VolleyXP's `.pnpmfile.cjs` points every `@squilp` package at a local clone when `SQUILP_LOCAL` is set. `pnpm squilp:local` installs that way without reading or writing the lockfile, `pnpm squilp:npm` installs from the lockfile again, and `pnpm squilp:status` says which is in use. The clone is `../squilp`, or `SQUILP_PATH`.
- No `package.json` or lockfile changes, so nothing local is committed, and CI and Vercel keep using npm.
- One React: the phone app's Jest maps React and React Native to VolleyXP's own, and Metro resolves them from VolleyXP for files in the clone. Metro does not watch the clone, which crashes it, so it restarts after a Squilp change. Web Storybook and Next.js need nothing.
- Squilp merges as before, and releases when VolleyXP has a pull request ready that needs the new code, carrying whatever has merged since.

## Consequences

- A VolleyXP pull request that needs new Squilp code still waits for a release before it merges.
- Type checks can differ in local mode, as the clone brings its own copy of React's types; the npm one, in CI, is the check that counts.
- Squilp must be built for VolleyXP to see a change: `pnpm build`, or `pnpm exec turbo watch build`.
