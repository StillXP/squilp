# 0041: Where primitives live

Status: Accepted · Date: 2026-12-02

## Context

0040 left color primitives out of the built files, so apps cannot use `purple-700`. That raised where primitives live for designers and reviewers, and whether Figma should hold them. The plan makes code the source of truth for tokens, with Figma variables generated from the build.

## Options considered

- In code: keep primitives out of the built files, ship them as CSS variables only, or ship them everywhere with a lint rule against using them.
- In Figma: a collection in the library that is not published, published but kept out of the color pickers, or published and visible everywhere.

## Decision

- **Source of truth:** the token source in the repo, such as `packages/tokens/src/color.tokens.json`. Primitives are stored, reviewed and versioned there, and left out of the built files.
- **Figma:** the library file holds a Primitives collection that the roles point at, filled by the Figma sync. It is not published, so product files see only roles, and those roles still resolve to the right values.
- **Docs:** the foundation pages show the full palette with values and contrast.
- **New colors:** exploring in Figma may use anything. A color a product needs becomes a role in the repo, pointing at an existing primitive or at a new one added first. The build checks it and the sync brings it to Figma.

## Consequences

- Code and product files offer the same colors: roles only.
- A primitive can be retuned or renamed without a breaking change, as long as the roles keep their meaning.
- Charts, illustrations and similar uses get their own roles when they are built, instead of reaching for primitives.
- The Figma sync task builds the unpublished Primitives collection.
