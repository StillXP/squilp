# 0060: The web test harness

Status: Accepted · Date: 2026-12-08

## Context

Phase 3 sets up Storybook with axe-core and Chromatic before wave 1. 0018 keeps React Native out of web Storybook, and 0019 sets Chromatic's rules: TurboSnap, runs only when component or token files change, no Chromatic accessibility tests because axe runs in Storybook, one snapshotted variants story per component, and light and dark only on that story. Neither says how axe runs, which builder Storybook uses, how Chromatic is wired into CI, or what proves the harness before any component exists.

## Options considered

- axe runner: Storybook's Vitest addon with the accessibility addon, running every story as a browser test; or the older `@storybook/test-runner` (Jest and Playwright) against a built Storybook.
- Builder: `@storybook/react-vite`, or `@storybook/react-webpack5`.
- Chromatic: the `chromatic` CLI in its own CI workflow; or Storybook and axe now, Chromatic later.
- First story: a foundations smoke story, snapshotted; or a placeholder with snapshots off.

## Decision

- **Packages,** dev dependencies of `@squilp/storybook`, pinned exactly: `storybook`, `@storybook/react-vite`, `@storybook/addon-a11y` and `@storybook/addon-vitest` 11.0.3, `vitest` and `@vitest/browser-playwright` 5.1.2, `playwright` 1.65.2, `vite` 8.4.1, `react` and `react-dom` 19.3.1, `@types/react` 19.3.3, `chromatic` 18.17.0, and the two Fontsource packages from 0059. Vite stays on 8.4.1, the version Astro already locks, because 8.4.2 is inside pnpm's minimum release age. esbuild's install script stays off in `pnpm-workspace.yaml`: it only checks the binary, which pnpm installs from the platform package.
- **axe:** the Vitest addon runs every story in headless Chromium, with its play function and axe. An axe violation fails the test (`a11y.test: 'error'`), and axe checks the WCAG 2.0, 2.1 and 2.2 A and AA rules. `pnpm test` runs it, and CI installs Chromium first.
- **Builder:** Vite, which reads CSS Modules with no setup. The React package's own build stays open (0028).
- **Color modes:** a toolbar setting sets `data-color-mode` on the page (0030), with light, dark and high contrast. Storybook loads the tokens CSS and the same Inter and JetBrains Mono faces as the docs site (0043, 0059).
- **Chromatic:** `.github/workflows/chromatic.yml` runs `chromatic` on pull requests and pushes to main that touch tokens, core, react, Storybook or the lockfile. TurboSnap is on (`onlyChanged`). Token sources are listed as `externals`, because Storybook reads the built CSS, which git does not track, so a token change snapshots every story. Snapshots are off by default and each variants story turns them on with light and dark modes. The job needs a `CHROMATIC_PROJECT_TOKEN` secret and skips with a notice without one, as on pull requests from forks.
- **First story:** `Foundations/Smoke` in `apps/storybook/src` shows surfaces, text styles and the status colors. Its Variants story is the only one snapshotted until components arrive.
- **Component stories:** only `apps/storybook/src` is loaded for now. Where component stories live, and how Storybook reads component sources so TurboSnap can trace them, is decided with the first component.

## Consequences

- A visual change fails the Chromatic job until someone accepts it in Chromatic.
- Each token change costs a full set of snapshots, which is two per component while 0019's rules hold.
- CI downloads Chromium on every run, which adds about a minute.
- The Vitest addon and the accessibility addon move with Storybook's major versions, so Storybook upgrades need a look at both.
