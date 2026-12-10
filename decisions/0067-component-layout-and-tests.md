# 0067: Where components, stories and shared props live, and how they are tested

Status: Accepted · Date: 2026-12-10

## Context

The primitives are the first components. 0060 left open where component stories live and how Storybook reads component sources so TurboSnap can trace them. 0031 wants one API on React and React Native, but nothing enforced it. `@squilp/react` had no test runner. 0032 said props in the metadata files are generated from TypeScript in phase 3, without saying how.

## Options considered

- Layout: each component in its own folder in each package, with its stories beside it; or stories in `apps/storybook/src` and `apps/storybook-native/src`, apart from the code.
- Shared props: one TypeScript type per component in `@squilp/core`, or each package declaring its own.
- Web unit tests: Storybook play functions, run by the Vitest addon already in place; or Vitest browser mode in `packages/react` with `vitest-browser-react`, a new dependency.
- Props generation: a small script on the TypeScript compiler API, already a dependency; or `react-docgen-typescript`, a new dependency built mainly for web components.

## Decision

- **Layout:** `packages/react/src/components/<Name>/` holds `<Name>.tsx`, `<Name>.module.css` and `<Name>.stories.tsx`. `packages/react-native/src/components/<Name>/` holds `<Name>.tsx`, `<Name>.test.tsx` and `<Name>.stories.tsx`. Internal helpers sit in each package's `src/internal/`. Both Storybooks load stories from the packages and import the source, not the built package. Package builds leave stories and tests out.
- **Story dev dependencies:** for type checking, `@squilp/react` adds `storybook` and `@storybook/react-vite` 11.0.3, and `@squilp/react-native` adds `storybook` 11.0.3 and `@storybook/react-native` 11.0.1, the versions 0060 and 0061 already pinned. Web Storybook depends on `@squilp/react`, so Turborepo builds the packages first.
- **Native Metro:** the sources import each other with `.js`, as `tsc` needs (0028). Storybook's Metro config retries a relative `.js` import without the extension, and Jest maps it the same way.
- **Shared props:** each component's props are one type in `packages/core/src/components/`, such as `TextProps<Node>`, which takes each platform's node type. Both packages use it; a prop only one platform has is marked `@platform web` and left out on the other with `Omit`. Lists of values, such as `textVariants`, are exported beside the types, for stories and docs.
- **Web unit tests:** play functions in each component's stories, which the Vitest addon runs in Chromium with axe (0060). No new dependency. `@squilp/react` also runs `node --test` for the build checks from 0065.
- **Props generation:** `packages/core/metadata/props.js` reads the shared types with the TypeScript compiler API and writes `api.props` into each metadata file, with values, defaults from `@default`, whether a prop is required, its description and `platformOnly` from `@platform`. `pnpm --filter @squilp/core props` writes them, and a core test fails when a file is out of date.
- **Phase 3 checks from 0032:** core tests fail if a component folder has no metadata file, if a file claims a platform that has no component, or if a file lists a token that does not exist. Core gets `@squilp/tokens` as a dev dependency, so the token catalog is built first.

## Consequences

- The compiler keeps the two platforms' props the same; a change to a shared type reaches both.
- TurboSnap traces a story to the component beside it.
- Play functions test in a real browser, but React Native components are tested only by Jest in CI; on-device stories are checked by hand (0061).
- `@squilp/core` carries types that only the component packages use. They are type-only, apart from the small value lists and `gridColumnsBySizeClass`.
