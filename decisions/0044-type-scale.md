# 0044: Text styles are built from a type scale

Status: Accepted, who uses the scale superseded by 0045 · Date: 2026-12-04

## Context

0043 built one CSS variable for every property of every text style, 75 in all, so styles that share a value repeat it: `--squilp-text-body-sm-font-size` and `--squilp-text-label-md-font-size` are both 0.875rem. The Figma trial showed the same problem from the other side. Figma has no composite typography variable, so the 15 `typography` tokens could not become variables, and text styles had nothing to bind to. DTCG also requires a `typography` token's line height to be a ratio, so a shared line height cannot sit inside one.

## Options considered

- Text styles as groups of single-property tokens, each pointing at a shared scale.
- Keep the `typography` tokens and share every property except line height, which stays a ratio in each style.
- Keep the `typography` tokens and point their line height at a dimension scale, which is not valid DTCG.

Within the first option:

- Line height as a scale on the 4 px grid, or as a ratio per style.
- Letter spacing as a scale, or written in each style.
- Scale names as numbers (`font-size-200`) or as t-shirt sizes (`font-size-sm`).
- The scale open to apps and components, or reached only through the text styles.

## Decision

- **Type scale:** `font.size` (9 steps), `font.weight` (4), `line-height` (8, on the 4 px grid) and `letter-spacing` (6, where 400 is none), in `font.tokens.json`. Steps are numbered, so a value can be added between two others.
- **Text styles:** each of 0043's 15 styles is a group of five tokens, `font-family`, `font-size`, `font-weight`, `line-height` and `letter-spacing`, each pointing at the scale or at `text.family`. They are valid DTCG.
- **Web:** the scale is built as CSS variables, such as `--squilp-font-size-200` and `--squilp-line-height-200`, in rem. Text styles have no variables of their own. Each style's Tailwind class, such as `text-body-sm`, sets all five properties from the scale.
- **Who uses the scale:** only the text styles. The scale has no Tailwind namespace, so there is no `text-200` class, and components use text styles, not scale variables.
- **React Native:** one style object per style, as before, with the line height in px.
- **Families:** stay `text.family.default` and `text.family.code`, built as `--squilp-text-family-*`. The fonts in `font.family` stay unbuilt (0041), because the platform files swap them.

## Consequences

- The web goes from 75 type variables to 29: 27 in the scale and 2 families.
- Changing a scale value changes every style that uses it. A style that needs a new value gets a new scale step.
- Tools that read DTCG see five tokens per style, not a text style. The Figma sync builds text styles from the groups and binds them to the scale variables.
- 0043's web decision of one variable per property is superseded. The rest of 0043 stands.
- The raw-value check for CSS Modules in phase 3 should also flag scale variables used directly in components.
