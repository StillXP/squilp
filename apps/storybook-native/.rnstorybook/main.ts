import type { StorybookConfig } from '@storybook/react-native';

// Controls and actions are built in (0061). Component stories sit beside their
// components in @squilp/react-native and VolleyXP's @volleyxp/react-native, as
// on the web (0067, 0084).
const main: StorybookConfig = {
  stories: ['../src/**/*.stories.?(ts|tsx)', '../../../packages/react-native/src/**/*.stories.?(ts|tsx)', '../../../packages/volleyxp-react-native/src/**/*.stories.?(ts|tsx)'],
};

export default main;
