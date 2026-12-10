# 0075: Releases happen at roadmap gates

Status: Accepted · Date: 2026-12-10

## Context

Changes reach main several times a day in phase 3. Each change to a published package carries a changeset, and the release pull request (0036) collects them. Merging it stages every package on npm for the owner to approve (0037, 0055), which takes time each run. Only `@squilp/tokens` and `@squilp/core` are public, so a release today ships no components: React and React Native join in phase 3 (0055). The plan also publishes the Figma library and the packages as one release, and 0024 asks for a rented-device pass before each minor version.

## Options considered

- Merge the release pull request whenever it is ready, as now.
- Merge it at each roadmap gate, and between gates only when a consumer needs a fix.
- Merge it only at Gate 4, when every component is at Beta: fewest releases, but the pipeline goes untested for months and one changelog covers the whole build.

## Decision

- **Releases happen at roadmap gates.** The release pull request stays open while changesets collect in it, and is merged when a gate passes. The next is Gate 3, when React and React Native go public with wave 1 and the Bracket.
- **Between gates,** a release happens only when a consumer needs a fix, such as VolleyXP or the scorekeeper app once they install from npm.
- **A release is the whole set,** in this order: run the Figma page scripts and `figma:connect` on the library, publish the Figma library, then merge the release pull request and approve the stages. The library and the packages keep one version (0021).
- Changesets are still required on every pull request that changes a published package. Only when they are released changes.

## Consequences

- Main runs ahead of npm and of the published Figma library between gates. The docs site, Storybook and the apps in this repo use the workspace, so they stay current.
- The library file can hold changes that are not published yet, such as the Beta label on the primitives' Docs frames, which the next release brings.
- Fewer releases need fewer rented-device passes under 0024.
- A pipeline problem shows up at the gate, not the day it starts. The first release after this record tests it.
