# 0058: The docs site on Vercel

Status: Accepted · Date: 2026-12-08

## Context

0021 has Vercel host the docs site, and 0028 moved the deployment to phase 3. Neither said how deploys run, where the site lives, who can open previews, or where the project's settings are kept.

## Options considered

- Deploys: Vercel's Git integration; a GitHub Actions workflow running the Vercel CLI after CI passes; or production only, from the Release workflow.
- Address: `squilp.vercel.app` for now, or a custom domain.
- Previews: public, or behind Vercel's login.
- Settings: `vercel.json` in `apps/docs`, or the dashboard only.

## Decision

- **Deploys:** Vercel's Git integration. Main goes to production and every pull request gets a preview, linked on the pull request. No Vercel token is kept in GitHub.
- **Address:** `squilp.vercel.app`, which is also Astro's `site`. A domain can come later without code changes beyond `site`.
- **Previews:** public. The repository and the docs are public, so reviewers need no Vercel account.
- **Settings:** `apps/docs/vercel.json` holds the install, build and output settings. Install uses the pnpm version in the root `package.json`, as CI does. The build runs through Turborepo, so the tokens build first. A push that changes nothing the site uses (`apps/docs`, `packages/tokens`, the root package and lock files, `turbo.json`) since the last deploy skips the build. With no earlier deploy to compare with, it builds. The dashboard holds only the root directory, `apps/docs`, and the preview protection setting.

## Consequences

- A deploy does not wait for CI. A broken main still shows up in CI, and Vercel keeps the last good production deploy if its own build fails.
- The skip list has to grow when the site starts reading another package, such as `@squilp/core` for the metadata.
- The dashboard settings are not in the repo; this record names them.
