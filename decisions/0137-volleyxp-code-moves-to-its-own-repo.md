# 0137: VolleyXP's product layer and the scorekeeper move to VolleyXP's repo

Status: Accepted · Date: 2026-12-14

## Context

0084 put VolleyXP's product layer in this repo as three private packages, and 0132 put the Expo scorekeeper app in `apps/`. VolleyXP's web app has always lived in its own repo, and it now installs Squilp from npm (0135). With the product spread over two repos, Squilp's releases, Storybook, Chromatic snapshots and docs carry one product's code, and nothing shows that Squilp works for a team that installs it from npm.

## Options considered

- **Keep them here:** one pull request can change a Squilp component and the product code that uses it, and workspace links need no publishing. But Squilp stays tied to one product, and the product layer would need its own registry to reach VolleyXP's web app.
- **Move them to VolleyXP's repo:** VolleyXP becomes an ordinary consumer, and the product ships from one place. A Squilp change that breaks the product is found when VolleyXP upgrades, not in the same pull request.
- **Move the web app here:** turned down in 0135.

## Decision

The owner chose to move them, when this record recommends.

- `@volleyxp/core`, `@volleyxp/react`, `@volleyxp/react-native` and the scorekeeper app move to github.com/StillXP/volleyXP, as private workspace packages there.
- **When:** after the first release that puts `@squilp/react` and `@squilp/react-native` on npm. Until then VolleyXP has nothing to install, and vendoring tarballs is the Lock In habit the audit dropped.
- **With them go** their stories, tests, metadata, Code Connect templates and the VolleyXP Figma file's mapping. VolleyXP gets its own Storybook and CI.
- **What stays:** Squilp's docs site keeps the migration guide (0134), and its VolleyXP section links to VolleyXP's Storybook instead of hosting the components' pages. The eval set (0133) keeps its VolleyXP tasks, because they are built from Squilp's components only.
- They are removed from this repo in the same step, so there is never a second copy.

## Consequences

- Parts of 0084 (where the product layer lives) and 0132 (where the scorekeeper lives) are superseded.
- VolleyXP moves from npm to a workspace setup that can hold an Expo app, and gains CI. The pull requests that do it will lay out the options.
- Squilp's Chromatic budget and Storybook shrink to Squilp's own components.
