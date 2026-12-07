# 0050: The library file gets the sync, and its pages use variables

Status: Accepted · Date: 2026-12-07

## Context

Every sync so far went to a draft file (0046). The library file from 0029 had no variables or styles, and its pages used raw grays, Inter sizes and spacing until phase 2 (0029). Its link stays out of this public repo (0029), but the sync config names the target file. Some page values matched no token: two text grays, a 120 px cover padding, and text sizes and weights between the styles.

## Options considered

- Library key: in an untracked local config, or committed.
- Draft file: kept as a sandbox, or retired.
- Values without a token: snapped to the nearest token, or the cover title kept at 128 px as an exception.

## Decision

- **Library key:** `packages/tokens/figma/tokens.config.local.json`, which git ignores (`*.local.json`). The committed `tokens.config.json` keeps pointing at the draft.
- **Draft:** kept, to try sync changes before they reach the library.
- **Library:** synced the same way as the draft: 199 variables, then the Figma script's text, effect and grid styles, then a drift check.
- **Pages:** every color, text run and spacing value is bound to a variable or text style. Values without a token snap to the nearest: both text grays become `color/text/muted`, white page frames `color/background/page`, the 120 px cover padding `space/32`, page titles `heading/xl`, the cover title `display` and other in-between text the nearest style. The cover frame is set to the Dark mode instead of using dark colors of its own.

## Consequences

- The pages follow the tokens: a token change reaches them at the next sync.
- The cover title is 48 px instead of 128 px, and the page titles 36 px instead of 40 px.
- A release sync uses the local config, so it can only run where that file exists. The drift check in CI (roadmap row 34) needs the key from a secret.
- New pages use variables and styles from the start.
