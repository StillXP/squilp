import type { StorybookConfig } from '@storybook/react-vite';

// Web only (0018). Component stories sit beside their components in
// @squilp/react, so TurboSnap traces them to the code (0067).
const config: StorybookConfig = {
  framework: '@storybook/react-vite',
  stories: ['../src/**/*.stories.tsx', '../../../packages/react/src/**/*.stories.tsx'],
  addons: ['@storybook/addon-a11y', '@storybook/addon-vitest'],
  core: { disableTelemetry: true },
};

export default config;
