# 0135: Publish the React packages

Status: Accepted · Date: 2026-12-14

## Context

The VolleyXP web app lives in its own repo and has to install Squilp to move onto it (0134). `@squilp/react` and `@squilp/react-native` were still private, although 0055 planned for them to join npm in phase 3. The three `@volleyxp/*` packages were private too, and 0084 left it to the owner to decide how VolleyXP's layer is published.

## Options considered

- **Publish all to npm:** the React packages join as 0055 planned, and the VolleyXP layer goes public too.
- **Squilp on npm, VolleyXP on GitHub Packages:** keeps the product layer private, but adds a second registry and a token in the VolleyXP repo.
- **Move the VolleyXP app into this monorepo:** workspace links, nothing published, but the product's history and deploys mix with the design system's.

## Decision

The owner first chose to publish all of them. Before that merged, the owner decided to move the product layer to VolleyXP's repo instead (0137), so only Squilp's packages are published.

- `@squilp/react` and `@squilp/react-native` stop being private and keep their place in Squilp's fixed version group.
- `@volleyxp/core`, `@volleyxp/react` and `@volleyxp/react-native` stay private. They move to VolleyXP's repo, where they need no registry.
- `@squilp/mcp-server` stays private until the hosted endpoint in phase 5.
- Each new package needs the one-time first upload and trusted publisher in `RELEASING.md` before its first release.

## Consequences

- The release that carries this change stages two new packages, so the first-upload steps come first, or staging fails.
- The Tag release workflow tags every public package, so it fails until both are live.
- VolleyXP installs Squilp from npm like any other app.
