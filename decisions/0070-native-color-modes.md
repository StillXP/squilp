# 0070: How React Native components get the color mode

Status: Accepted · Date: 2026-12-10

## Context

On the web, apps set `data-color-mode` and components read the CSS variables (0030). React Native components need the mode to choose from the theme's light, dark and high-contrast colors. 0022 says the modes follow the system's dark theme. The native Storybook already followed the device and let a story fix a mode (0061).

## Options considered

- A provider, `SquilpProvider`, with an optional `colorMode`; without one, components follow the device's light or dark setting.
- No provider: components call `useColorScheme()`. Apps could not force a mode or turn on high contrast.
- A provider with a required `colorMode`.

## Decision

- `@squilp/react-native` exports `SquilpProvider` with an optional `colorMode` (`light`, `dark` or `high-contrast`). Components read the mode from context. Without a provider, or without `colorMode`, they follow the device's light or dark setting.
- High contrast comes only from `colorMode`. Following the system's contrast setting can be decided later.
- The native Storybook's preview wraps every story in `SquilpProvider` with the story's mode. It imports the provider from source, the same modules the stories use, so they share one context.
- The web has no provider: `data-color-mode` already does this job. The provider is the one platform-only export.

## Consequences

- Apps need no wrapper to get light and dark; they add one to choose a mode.
- Components re-render when the device switches between light and dark.
- The provider is where later app-wide settings, such as density, can go.
