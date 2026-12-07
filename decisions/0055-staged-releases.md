# 0055: Staged releases and the first packages

Status: Accepted · Date: 2026-12-07

## Context

0037 chose Changesets for versions and `pnpm stage publish` with trusted publishing, so no npm token is stored and nothing goes live until the owner approves it on npm. It left three things for the first release: how a package that is not on npm yet gets a trusted publisher, which packages go out, and how tags are made only after approval. npm's docs (October and November 2026) say a trusted publisher is set up in a package's settings, so the package must exist first. Staging a package that does not exist creates a public `0.0.0-stage` placeholder. A new trusted publisher expires if its first publish does not happen within 2 days. Staging works with trusted publishing; approving always needs the owner's two-factor code.

## Options considered

- First upload: the owner stages each package once by hand to create it, then adds the trusted publisher; the owner publishes 0.1.0 by hand; or a short-lived npm token stored for one release.
- Packages: `@squilp/tokens` and `@squilp/core`, or all five.
- Tags: a workflow the owner runs after approving, or a scheduled job that tags whatever is live.
- A protected `npm` environment for the publish job, or none.

## Decision

- **First upload:** the owner stages each package once from their own machine, which creates it on npm, rejects that stage, and adds the trusted publisher. The first real release then goes through CI, within 2 days.
- **Packages:** `@squilp/tokens` and `@squilp/core` stop being private and go out as 0.1.0. React, React Native and the MCP server stay private until phase 3 and join at the shared version then. The tokens package ships only what its `exports` point at, not the Figma sync output.
- **Staging:** a `publish` job in `release.yml` runs `pnpm stage publish --recursive` when the release pull request merges, or when started by hand. It does not run on other pushes, so a release waiting for approval is not staged twice.
- **Tags:** a Tag release workflow, run by hand after approval. For each public package it checks the version is live on npm, tags the commit that set the version as `@squilp/name@version`, and makes a GitHub release from the changelog.
- **Environment:** the publish job runs in a GitHub environment named `npm`, limited to `main`, and the trusted publishers name it.
- The steps are in `RELEASING.md`.

## Consequences

- The `0.0.0-stage` placeholders stay visible on npm.
- If pnpm cannot sign in with trusted publishing from CI, the publish step changes to Changesets' own publish, as 0037 allows, with its own record.
- A package joining later needs the same first upload by hand.
