# 0042: Contrast checks

Status: Accepted · Date: 2026-12-02

## Context

The plan asks for every semantic color pair to meet its contrast target in every mode, checked in CI. 0040 checked 279 pairs once and accepted six misses: the filled red in dark mode on lighter surfaces.

## Options considered

- Which pairs: a list kept beside the tokens, or every text role on every background, which would fail on pairs nobody uses, such as red text on a red button.
- The six misses: listed as exceptions with a reason, or no check of filled controls against their surface.

## Decision

- **Pairs:** `packages/tokens/contrast-pairs.json` lists each pair once, and the token build checks it in every mode. Names leave out `color.`, such as `background.accent.hover`.
- **Targets:** text 4.5:1, or 7:1 in high contrast. Borders and filled controls 3:1 against their surface.
- **Coverage:** every text and border role must be in a pair, or be listed as decorative with a reason. `border.default` is decorative.
- **Exceptions:** a pair below its target needs an exception with its mode and a reason. An exception for a pair that now passes, or that is not listed, stops the build.
- **Formula:** WCAG 2 contrast, written in the package. No new dependency.

## Consequences

- The build, and so CI, stops when a color change makes a listed pair unreadable.
- A new text or border role needs a pair before it can ship.
- The six dark mode misses from 0040 are listed as exceptions.
- Pairs with icons, states other than accent, and large text come with the components that need them.
