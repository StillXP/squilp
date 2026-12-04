# 0045: Apps can use the type scale

Status: Accepted · Date: 2026-12-04

## Context

0044 opened the type scale only to the 15 text styles, so every new combination of size, weight and line height would need a new style in the system. Squilp and VolleyXP are both in heavy development, and adding a style for each new need would slow both down. The owner ran typography this way on an earlier design system, with fixed styles added later, and design and development both took to it.

## Options considered

- Keep 0044: the scale only through the 15 styles.
- Open the scale to apps and drop the styles until later.
- Keep the 15 styles and also open the scale to apps, with guardrails.

## Decision

- **Styles stay:** the 15 text styles remain the default, and the system's own components use only them.
- **Apps can combine the scale:** on the web through Tailwind (`text-200`, `font-semibold`, `leading-300`, `tracking-400`), and on React Native through the theme (`font.size`, `font.weight`, `lineHeight`, `letterSpacing`).
- **Default line heights:** each font size names its default line height, so `text-200` alone is 14 px on a 20 px line. The default is the line height most styles at that size use; ties go to the body style, so 18 px sits on 32 px. `leading-*` overrides it.
- **Figma:** the scale variables can be bound to any text layer, and the 15 text styles stay published.
- **Later:** combinations used in VolleyXP are collected, and the common ones become text styles when the system settles.

## Consequences

- Two screens can set the same kind of text differently. Review and, later, the MCP `check_usage` tool catch combinations that should be a style.
- Moving to fixed styles later needs a list of the combinations in use, which `check_usage` (phase 4) provides.
- The raw-value check for CSS Modules in phase 3 lets apps use the scale but keeps components on the text styles.
- 0044's rule that only the text styles use the scale is superseded. The rest of 0044 stands.
