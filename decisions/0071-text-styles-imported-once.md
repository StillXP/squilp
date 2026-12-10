# 0071: Components import the text styles module

Status: Accepted · Date: 2026-12-10

Partly supersedes 0066.

## Context

0066 has components set a text style with `composes: body-md from '@squilp/tokens/text-styles.module.css'`. The first build showed that Vite copies the whole module into `styles.css` for every CSS Module that composes from it: Text and Heading made two copies, and each new component would add one.

## Options considered

- Import the module in TypeScript and add its class beside the component's own.
- Keep `composes` and remove the repeated rules with a Vite plugin of our own.
- Keep `composes` and accept a copy, about 2 KB, per component.

## Decision

- Components import the module, `import textStyles from '@squilp/tokens/text-styles.module.css'`, and add a class, as in `cx(styles.text, textStyles['body-md'])`. Vite treats it as one module, so its rules land in `styles.css` once and keep one set of class names.
- The rest of 0066 stands: the lint rule still rejects font properties and the scale variables in component CSS Modules.

## Consequences

- A component's text style shows in its TypeScript, not its CSS.
- `composes` from the module still works, but adds a copy; review keeps it out.
