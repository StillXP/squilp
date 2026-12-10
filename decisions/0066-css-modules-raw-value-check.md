# 0066: The raw-value check for CSS Modules

Status: Accepted, text styles in components superseded by 0071 · Date: 2026-12-08

## Context

0013 styles components with CSS Modules, and 0030 left their raw-value check to phase 3. 0044 and 0045 add that components use the 15 text styles and not the type scale, and that the check should enforce it. But text styles have no CSS variables, only Tailwind classes, so a CSS Module had no way to set one without the scale. 0047 also tied a rule against Tailwind's bare values, such as `z-10`, to this check.

## Options considered

- Linter: ESLint with `@eslint/css`, Stylelint, or a script of our own on PostCSS.
- Text styles in CSS Modules: a generated CSS Module with one class per style, used with `composes`; a CSS variable per style; or the scale in components, checked as a set.
- Tailwind bare values: in the same change, or as a task of its own.

## Decision

- **Linter:** ESLint 10.15.0 with `@eslint/css` 2.0.1, a dev dependency of the repo root. The check is a rule of our own, `squilp/css-values` in `lint/css-values.js`, for `packages/*/src/**/*.module.css`. `pnpm lint` runs it after the build, because it reads the built `tokens.json` (0063). The JavaScript and TypeScript rule sets are now scoped to script files, because their rules cannot read CSS. 0033's rule that every exception gives a reason works on CSS comments too.
- **What it rejects:** raw colors (hex, named colors and color functions), sizes in length units other than 0, durations, easing keywords and functions, plain `z-index` numbers, opacity other than 0 and 1, `--squilp-*` variables that do not exist, setting a `--squilp-*` variable, and these values inside `var()` fallbacks and custom properties. Percentages, `fr`, viewport and container units, angles and plain numbers elsewhere are layout and stay allowed.
- **Queries:** media and container queries cannot read variables, so a width in one must equal a breakpoint or size class token's value.
- **Text styles:** the tokens build writes `@squilp/tokens/text-styles.module.css`, one class per style, such as `.heading-md`, from the same code as the Tailwind classes. Components write `composes: heading-md from '@squilp/tokens/text-styles.module.css'`. The check rejects the font properties (`font`, `font-family`, `font-size`, `font-weight`, `line-height`, `letter-spacing`) and the scale and family variables in components.
- **Tailwind:** 0030's rules already reject `z-10`, `duration-150`, `delay-100` and `opacity-50`. Two rules close what was left: line heights off the line-height scale (`leading-none`, and short numbers such as `leading-6`, which are spacing steps) and raw easing (`ease-linear`, `ease-initial`).

## Consequences

- A component cannot reach a raw value without an exception comment that says why.
- The text styles module is one small file, about 2 KB, that lands once in the React stylesheet (0065).
- Tests keep the module's classes equal to the Tailwind classes, and a trial build showed `composes` resolving through the package name in Vite.
- Lint needs the tokens built first. Run alone, it says so.
- `@eslint/css`'s own rules, such as `use-baseline`, are not turned on. That can be decided separately.
- `@squilp/tokens` gets a patch release (0025).
