# @squilp/react-native

React Native components for iOS and Android, sharing the web API (decision 0008).

```tsx
import { Heading, SquilpProvider, Text } from '@squilp/react-native';

<SquilpProvider>
  <Heading level={1}>Spring league bracket</Heading>
</SquilpProvider>
```

Components: Text, Heading, Icon, Stack and Grid, at Alpha. Icon needs `react-native-svg` (0068) and Date picker needs `@react-native-community/datetimepicker` (0142). Expo Go includes both.

## Color modes

Components follow the device's light or dark setting. `SquilpProvider` chooses a mode instead, with `colorMode="light"`, `"dark"` or `"high-contrast"` (0070).

## Components

Each component has a folder in `src/components/<Name>/`: the component, its tests and its stories (0067). Its props are a shared type in `@squilp/core`, without any prop that only the web has.

## Tests

`pnpm test` runs React Native Testing Library on Jest with Expo's preset (0061). Query by role and accessible name, as a screen reader would. Component tests sit beside their components; the harness test is in `test/`. The stories load in `apps/storybook-native`.
