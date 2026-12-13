# 0085: The Figma property check and the design QA template

Status: Accepted · Date: 2026-12-13

## Context

Roadmap row 51 asks for "the Figma component property check in CI and a design QA pull request template". The plan names two kinds of drift: API drift, where Figma's properties differ from the code's props, and visual drift, where the built component does not look like the design. 0031 says the check matches names by rule, with `state` as the only exception. The page scripts already build the components from the metadata (0072), but a run can fail, be skipped, or meet a hand edit. CI cannot read the library: the variables API needs an Enterprise plan, and the token check reads a committed snapshot instead (0051). CI secrets are not set up yet.

## Options considered

- **Read Figma from CI** with the REST API and a token: component properties are readable on Professional, but it needs a secret and the file key in CI, and the key stays out of the public repo (0050).
- **A committed snapshot**, as for the tokens: an agent reads the properties through the official Figma MCP after the page scripts run, and CI compares the snapshot with the code.
- **No check**: trust the generated scripts.

## Decision

- **A committed snapshot.** `packages/core/figma/properties.js script` writes a read-only `dist/Properties.js`, which reads each component set named in `library-nodes.json`. Its result, saved with `write`, is `figma/properties.json`.
- **The rules:**
  - Each `figmaProps` row with a Figma property must name one the set has.
  - An Aligned row has the code prop's name, the same variant options and the same default.
  - A row that Differs may add options, but lacks none.
  - Every Figma property has a row, except `state` and `show<Name>`, which shows the `<name>` property. That extends 0031's one exception by a pattern that every optional slot and icon uses (Button's `showIconStart`, Card's `showMedia`).
- **In CI**, after the token check: a notice on a pull request, and a failure on the release pull request, as 0051 does.
- **A pull request template** with design QA:
  - a link to the Figma frame;
  - screenshots on web, iOS and Android in light and dark;
  - checks for tokens, the shared API and the property snapshot;
  - accessibility checks;
  - the root tests, the changeset and the Beta requirements.

  Visual drift after release stays with Chromatic.
- The first snapshot was read on 2026-12-13: 9 component sets, with no difference from the code.

## Consequences

- A prop change reaches Figma by running the page scripts and then `Properties.js`, and the snapshot rides with the code change.
- Moving the check to the REST API, once CI secrets exist, needs only the read: the comparison stays.
- VolleyXP's file will need its own snapshot when its components are built from code.
