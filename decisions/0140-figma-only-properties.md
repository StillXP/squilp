# 0140: Figma-only properties are listed, with a reason

Status: Accepted · Date: 2026-12-15

## Context

The property check (0085) compares a snapshot of the library with the code, and fails the release pull request when they differ. The snapshot held 10 component sets and was not extended as waves 2 to 4 added 32 more. With all 42, the check reports 36 differences. 35 are properties only Figma has, such as Sheet's `screen` or the `invalid` look of a field, which 0085 allows only for `state` and `show<Name>`. The last is Data table's `layout`, whose options stand for `compactLayout`'s values under other names.

## Options considered

- **List the Figma-only properties in the check, each with its reason:** nothing changes in Figma, and an unlisted property still fails.
- **Add them to the Props tables as rows marked Figma only:** designers see them there too, but it means rerunning 19 page scripts and publishing the library again.
- **Allow more names by pattern:** shorter, but a pattern also lets through mistakes.

## Decision

The owner chose the list. It adds to 0085's rules, which stay.

- `figmaOnlyProps` in `packages/core/figma/properties.js` names each Figma-only property by component, with its reason.
- A property that is not in the Props rows, not covered by 0085's exceptions and not listed fails the check.
- A listed property that the set no longer has, or that a code prop now covers, fails too, so the list cannot go stale.
- `figmaOptions` maps code values to Figma options where a variant names them its own way.
- The snapshot covers every component set in `library-nodes.json`, and a test fails if one is missing.

## Consequences

- A new component's snapshot has to be read before its pull request passes the tests.
- A new Figma-only property is a visible line in a diff, with its reason.
- The Props tables in Figma do not show these properties.
