import type { StorybookConfig } from '@storybook/react-native';

// Controls and actions are built in. Only src/ loads for now, as on the web (0060, 0061).
const main: StorybookConfig = {
  stories: ['../src/**/*.stories.?(ts|tsx)'],
};

export default main;
