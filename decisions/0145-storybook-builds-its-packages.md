# 0145: `pnpm storybook` builds the packages it reads first

Status: Accepted · Date: 2026-12-22

## Context

The web Storybook loads the components' source from `packages/react`, but `@squilp/core` and `@squilp/tokens` from their built `dist` folders. After a pull that changes them, `dist` is still the old build. Side navigation broke this way after 0144 merged: it imported a function that the old build of `@squilp/core` did not have.

## Options considered

- **Build in the root `storybook` script:** nothing to remember, and Turborepo skips packages that have not changed.
- **Leave the script alone:** it starts as before, but people have to know to build after a pull.

## Decision

`pnpm storybook` runs `turbo run build --filter="@squilp/storybook^..."`, which builds the packages the web Storybook depends on, then starts it. This changes the `storybook` script in 0089; the rest of 0089 stays.

## Consequences

- A change to `@squilp/core` or `@squilp/tokens` while Storybook is running still needs a build.
- `pnpm --filter @squilp/storybook dev` starts it without building.
- `pnpm storybook:native` does not build first.
