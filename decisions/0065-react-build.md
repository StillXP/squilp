# 0065: The React build

Status: Accepted · Date: 2026-12-08

## Context

0028 builds every package with `tsc` alone, and left the React build to be decided again at the first component, because `tsc` does not copy CSS Modules. 0013 styles components with CSS Modules and CSS variables, and the plan wants a library that needs no styling tool from apps and works with React Server Components. Storybook already reads CSS Modules through Vite 8.4.1 (0060).

## Options considered

- Vite library mode: CSS Modules compiled at build time into one stylesheet.
- `tsc`, plus a script that copies each `.module.css` beside its JavaScript, so each app's bundler compiles them.
- tsdown, a Rolldown library bundler whose CSS Modules support is young.

A trial build with Vite 8.4.1 and one module per source file gave scoped class names in a single `styles.css`, one JavaScript file per component, and `'use client'` kept at the top of the component that had it, though Rolldown warns that it may not be.

## Decision

- **Tool:** Vite 8.4.1 in library mode, a dev dependency of `@squilp/react`, the same version as Storybook and Astro. ES modules only.
- **Output:** one JavaScript file per source file (`preserveModules`), so apps load only the components they use. React and every other dependency stay external.
- **CSS:** CSS Modules compile to Vite's scoped class names, in one file exported as `@squilp/react/styles.css`. Apps import it once, after `@squilp/tokens/tokens.css`. The package marks CSS files as side effects so bundlers keep the import.
- **Types:** `tsc --emitDeclarationOnly` writes the declarations.
- **Readable output:** no minifying. Apps minify their own builds, and readable published code is easier to debug.
- **Server Components:** a component that needs the browser starts with `'use client'`. A test checks that every source file with the directive still has it in `dist`, since Rolldown does not promise to keep it.

The rest of 0028 stands: core, React Native and the MCP server keep building with `tsc`.

## Consequences

- Apps need no CSS Modules support, only a way to load a CSS file, which every React framework has.
- Apps import one more stylesheet. The Getting started page says so.
- Class names are hashed, so they change between versions. Apps cannot target them, which fits 0031: components take no `className` or `style`.
- Storybook and the package build share one tool, but the package keeps its own Vite config.
- This record lands with the first code that uses it: the Vite config, the directive test and the `styles.css` export come with the first component.
