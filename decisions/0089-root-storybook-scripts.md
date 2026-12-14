# 0089: Root scripts start the two Storybooks

Status: Accepted · Date: 2026-12-13

## Context

The root `package.json` held only scripts that run across the repo (`build`, `lint`, `test`, `version`). Starting a Storybook took `pnpm --filter @squilp/storybook dev` or `pnpm --filter @squilp/storybook-native dev`, which are long to remember. The owner asked for a shorter command.

## Options considered

- **Root shortcuts** for the web and native Storybooks: short to type, at the cost of a few more root scripts to keep up as apps are added.
- **Keep `pnpm --filter`** only: one way to run any package's script and a root kept for repo-wide tasks, but long commands.
- **`npm run storybook`** as the documented form: works, but brings a second package manager into a repo pinned to pnpm.

## Decision

- The root has `storybook`, which runs `pnpm --filter @squilp/storybook dev`, and `storybook:native`, which runs `pnpm --filter @squilp/storybook-native dev`.
- They are run with pnpm: `pnpm storybook` and `pnpm storybook:native`.
- Other root scripts stay repo-wide. A new root shortcut for one package needs the owner's approval.

## Consequences

- `pnpm --filter` still works and stays the form for every other package script.
- If a Storybook app is renamed, its root script changes with it.
