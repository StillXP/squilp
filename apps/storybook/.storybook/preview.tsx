import type { Decorator, Preview } from '@storybook/react-vite';
import { useEffect } from 'react';
import '@squilp/tokens/tokens.css';
import './fonts.css';
import './preview.css';

type ColorMode = 'light' | 'dark' | 'high-contrast';

// Sets Squilp's color mode on the page, the way apps do (0030).
const withColorMode: Decorator = (Story, context) => {
  const mode = context.globals.colorMode as ColorMode;
  useEffect(() => {
    document.documentElement.dataset.colorMode = mode;
  }, [mode]);
  return <Story />;
};

const preview: Preview = {
  decorators: [withColorMode],
  globalTypes: {
    colorMode: {
      description: 'Squilp color mode',
      toolbar: {
        title: 'Color mode',
        icon: 'contrast',
        items: [
          { value: 'light', title: 'Light' },
          { value: 'dark', title: 'Dark' },
          { value: 'high-contrast', title: 'High contrast' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { colorMode: 'light' },
  parameters: {
    layout: 'padded',
    a11y: {
      // An axe violation fails the story's test (0019, 0060).
      test: 'error',
      options: {
        runOnly: {
          type: 'tag',
          values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'],
        },
      },
    },
    // Only each component's variants story is snapshotted (0019).
    chromatic: { disableSnapshot: true },
  },
};

export default preview;
