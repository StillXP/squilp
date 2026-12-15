# 0131: MCP server 0.2: resolve_token and check_usage

Status: Accepted · Date: 2026-12-14

## Context

The plan gives the MCP server two more tools: `resolve_token`, and `check_usage`, which flags raw values and components that do not exist. The roadmap adds Tailwind classes to `check_usage` for phase 4. 0063 left both for later. The repo already checks raw values with ESLint: `squilp/css-values` for CSS Modules (0066) and `eslint-plugin-better-tailwindcss` with Squilp's theme for apps (0030). Those need ESLint, the plugin and the Tailwind compiler.

## Options considered

- **How check_usage checks:** run the repo's ESLint rules inside the server, which makes ESLint, the CSS and Tailwind plugins and Tailwind runtime dependencies of a published package; compile classes with Tailwind alone, which still adds Tailwind; or a check of its own, written against `tokens.json` and the same restrictions, with no new dependencies but less exact than the lint rules.
- **What resolve_token takes:** a token name only; or a name, a CSS variable, a Tailwind class or a raw value, since agents more often hold one of the others.
- **Components:** check JSX elements imported from `@squilp/react` and `@squilp/react-native` against the component metadata; or leave components to `get_component`.

## Decision

- **check_usage has its own check,** with no new dependencies. It takes web code (CSS, CSS Modules, or JSX with Tailwind classes and style objects) and finds:
  - raw colors, sizes, durations, easing, z-index numbers and opacity, as `squilp/css-values` does, and font properties, which take a text style instead;
  - Squilp variables that do not exist, primitives among them, and type-scale variables;
  - in `class` and `className` attributes, `@apply` and class helpers such as `cn`: the restrictions in `lint/tailwind.js`, and classes that take a theme value but are not in Squilp's theme. Layout classes such as `flex` or `grid-cols-3`, and Tailwind's built-in values such as `w-full`, pass;
  - components used as JSX elements and imported from `@squilp/react` or `@squilp/react-native` that the metadata does not have, with the closest names.

  Each finding gives its line, what was found, the problem and, where it can tell, the tokens or classes to use, of the same kind: a raw `1rem` suggests space and size tokens, not a font size. A test fails when `lint/tailwind.js` gains a restriction that the server does not have.
- **resolve_token** takes a token name, a CSS variable, a Tailwind class with any variants, or a raw value, and an optional color mode. Side and axis classes, such as `px-stack-sm`, resolve to their base token. Raw values match across units: `16px` is `1rem` and `120ms` is `0.12s`. It never computes a value; it only compares with those the tokens build wrote (0063).
- **The lint rules stay the gate.** `check_usage` is for an agent to check its own code before handing it over; it can miss what ESLint catches.
- **Version:** the server stays private at 0.0.0 until it is published at the shared version (0055). "0.2" names this milestone in the roadmap.

## Consequences

- Agents can check a screen and find the tokens for the values they meant without reading the whole catalog.
- React Native code is not checked: the native theme's names are not in `tokens.json` yet (0063).
- The eval set can grade "no raw values" with `check_usage` and the lint rules.
