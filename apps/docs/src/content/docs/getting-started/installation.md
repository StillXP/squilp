---
title: Installation
description: Add Squilp's tokens to a web or React Native app.
---

Squilp's packages are published to npm under `@squilp`. The tokens and the shared logic are published now. The React and React Native components will follow.

## Tokens

```sh
npm install @squilp/tokens
```

The package has one entry for each platform:

| Import | For |
| --- | --- |
| `@squilp/tokens/tokens.css` | CSS variables, for web components |
| `@squilp/tokens/tailwind.css` | The Tailwind v4 theme, for web apps |
| `@squilp/tokens/react-native` | The React Native theme |

Light is the default color mode. To switch modes on the web, set `data-color-mode` to `light`, `dark` or `high-contrast` on an element, and everything inside it follows. Color has more on the modes.

## Shared logic

```sh
npm install @squilp/core
```

`@squilp/core` has the data formatting helpers and the icon map that web and mobile share. Data formatting has the details.
