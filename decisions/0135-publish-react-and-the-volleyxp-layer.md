# 0135: Publish the React packages and VolleyXP's product layer

Status: Accepted · Date: 2026-12-14

## Context

The VolleyXP web app lives in its own repo and has to install Squilp to move onto it (0134). `@squilp/react`, `@squilp/react-native` and the three `@volleyxp/*` packages were all still private. 0055 planned for the React packages to join npm in phase 3, and 0084 left the VolleyXP layer private until the owner decided how it is published.

## Options considered

- **Publish all to npm:** the React packages join as 0055 planned, and the VolleyXP layer goes public too. Uses the release flow that exists; the product layer becomes public code.
- **Squilp on npm, VolleyXP on GitHub Packages:** keeps the product layer private, but adds a second registry and a token in the VolleyXP repo.
- **Move the VolleyXP app into this monorepo:** workspace links, nothing published, but the product's history and deploys mix with the design system's.

## Decision

The owner chose to publish all of them to npm.

- `@squilp/react` and `@squilp/react-native` stop being private and keep their place in Squilp's fixed version group.
- `@volleyxp/core`, `@volleyxp/react` and `@volleyxp/react-native` stop being private and form their own fixed group, so the product layer has one version, separate from Squilp's. They start at 0.1.0.
- `@squilp/mcp-server` stays private until the hosted endpoint in phase 5.
- Each new package needs the one-time first upload and trusted publisher in `RELEASING.md` before its first release. The `@volleyxp` scope needs an npm organization of that name first.

## Consequences

- The release that carries this change stages five new packages, so the first-upload steps come first, or staging fails.
- The Tag release workflow tags every public package, so it fails until all five are live.
- VolleyXP's own repo installs these packages from npm like any other app.
