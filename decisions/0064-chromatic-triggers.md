# 0064: Chromatic runs only when what Storybook draws changes

Status: Accepted · Date: 2026-12-08

## Context

0019 and 0060 run Chromatic on pull requests and merges to main that touch tokens, core, react, Storybook or the lockfile, and a token change snapshots every story. On 8 December it ran 12 times. Release pull requests ran it, and so did the MCP server pull request, through its new dependencies in the lockfile, even though the built CSS did not change. That costs 2 snapshots a run today, but about 100 at gate 4, so about 25 token pull requests a month would use up the 5,000 free snapshots. A change to the token build scripts also did not count as a token change, because TurboSnap only saw the source files.

## Options considered

- Narrow the paths to the files that can change what Storybook draws, with a weekly full run on main for what the paths miss.
- Build the tokens and skip Chromatic when the CSS is the same as main's.
- Run on pull requests only when they have a label.
- Stop running on merges to main, if Chromatic carries accepted pull request baselines over.

## Decision

- **Paths:** Chromatic runs on pull requests and merges to main that change the token sources, the token build scripts that write tokens.css (`build.js`, `style-dictionary.config.js`, `text.js`, `modes.js`), `packages/react/src`, Storybook (but its README) or the workflow. Core and the lockfile no longer trigger it: Storybook does not use core yet, and Storybook's own dependencies are in its package.json.
- **Release pull requests** (`changeset-release/**`) never run it.
- **Externals:** the same token build scripts join the token sources in `externals`, so changing one snapshots every story, as a token change does.
- **Weekly:** every Monday at 06:00 UTC it snapshots every story on main, with TurboSnap off (`chromatic.weekly.json`) and `--force-rebuild`. This catches a lockfile bump or other change that the paths miss.

This replaces the paths in 0060 and narrows 0019's "touch components or tokens". The rest of both stands.

## Consequences

- A pull request that changes no input to tokens.css, the React components or Storybook costs no snapshots.
- A visual change from a transitive dependency shows up within a week, on main, not on its pull request.
- The weekly run costs one full set of snapshots: 2 today, about 100 at gate 4, so about 430 a month.
- When Storybook starts using core, such as the icon map, or loads the Tailwind theme, the paths and `externals` need those files added. The workflow and the config say to keep the two in step.
