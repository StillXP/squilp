import type { Preview } from '@storybook/react-native';
import { ScrollView, useColorScheme } from 'react-native';
// From the source, the same modules the component stories import, so they share
// one color mode context (0067, 0070).
import { SquilpProvider } from '../../../packages/react-native/src/SquilpProvider';
import { theme, type ColorMode } from '../src/theme';

// Stories follow the device's light or dark setting. A story can fix a mode,
// such as high contrast, with parameters: { colorMode: 'high-contrast' } (0061).
// SquilpProvider passes the mode to the components (0070).
const preview: Preview = {
  decorators: [
    (Story, { parameters }) => {
      const scheme = useColorScheme();
      const mode: ColorMode = parameters.colorMode ?? (scheme === 'dark' ? 'dark' : 'light');
      return (
        <SquilpProvider colorMode={mode}>
          <ScrollView
            style={{ backgroundColor: theme.color[mode].backgroundPage }}
            contentContainerStyle={{ padding: theme.space.inset.md }}
          >
            <Story />
          </ScrollView>
        </SquilpProvider>
      );
    },
  ],
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/,
      },
    },
  },
};

export default preview;
