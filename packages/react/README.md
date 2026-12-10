# @squilp/react

React components for the web, styled with CSS Modules and CSS variables (decision 0013).

```tsx
import '@squilp/tokens/tokens.css';
import '@squilp/react/styles.css';
import { Heading, Stack, Text } from '@squilp/react';
```

Load `styles.css` once, after the tokens. Components: Text, Heading, Icon, Stack and Grid, at Alpha.

## Building

`pnpm build` compiles the components with Vite into one file per source file and every CSS Module into `dist/styles.css`, then writes the declarations with `tsc` (0065). `pnpm test` checks the build: the stylesheet, a file per component, and that `'use client'` survives.

## Components

Each component has a folder in `src/components/<Name>/`: the component, its CSS Module and its stories (0067). Its props are a shared type in `@squilp/core`. Text styles come from `@squilp/tokens/text-styles.module.css`, imported in TypeScript (0071). The stories' play functions are the unit tests, run by `pnpm --filter @squilp/storybook test`.
