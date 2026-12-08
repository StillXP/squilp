# 0056: Foundations locked and Gate 2

Status: Accepted · Date: 2026-12-07

## Context

Gate 2 closes phase 2: foundations locked, contrast checks passing in every mode, and the token drift check passing against a fresh Figma export. Nothing said what "locked" means. The plan also asks for a git tag at each gate, and Gate 1 was never tagged. The phase 1 task for `@squilp/core` stayed open until phase 2 filled it (0028): phase 2 added the formatting helpers and the icon map, 0048 moved the size class hook to phase 3, and the state hooks are not built.

## Options considered

- Locked: a change rule, where changing an existing foundation needs a decision record; a freeze until 1.0 except for bug fixes; or no rule beyond semver, since 0.1.0 is published.
- Gate tags: `gate-1` and `gate-2` from now on, with `gate-1` added on the merge that finished phase 1 (#11) or on the merge where its gate sentence first passed (#2); or no tags.
- The open `@squilp/core` task: closed with the state hooks left to the first component that needs one, or moved to phase 3.

## Decision

- **Locked:** from Gate 2, renaming, removing or changing the value of an existing token in `packages/tokens/src`, or renaming or removing an icon name in the icon map, needs a decision record as well as a changeset. Adding tokens or icons does not, so planned work such as the compact density goes ahead without one.
- **Gate tags:** annotated tags. `gate-1` on `f83864f`, the merge of #11 that finished phase 1, and `gate-2` on the merge of the pull request that adds this record.
- **The `@squilp/core` task:** moves to phase 3 for the state hooks.
- **Gate 2 result, on 2026-12-07:** the build and tests pass. The contrast check covers 279 pairs in light, dark and high contrast; every pair reaches its target except 6 with written exceptions (0042). A dry run against the library found 194 variables unchanged and 5 letter spacings that differ only by float rounding, and `figma/drift.js` reports no drift. A fresh variables export matches the committed snapshot and the token sources. The styles were compared from the snapshot of the last sync, because reading them means running the Figma script, which writes to the file.
- **The library's foundation pages** keep their "Drafted" status until the docs site exists.

## Consequences

- A foundation change can no longer slip into a component pull request; it shows up as its own record.
- Phase 3 starts with one carried-over task, the state hooks, beside the size class hook from 0048.
- The first release showed that pnpm signs in to npm with trusted publishing from CI, which 0037 left unproven, so the fallback in 0055 is not needed. It also showed that the repository name in a trusted publisher is case-sensitive; `RELEASING.md` now says so.
