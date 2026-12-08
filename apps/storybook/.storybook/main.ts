import type { StorybookConfig } from '@storybook/react-vite';

// Web only (0018). Where component stories live is decided with the first
// component; until then only this app's own stories load (0060).
const config: StorybookConfig = {
  framework: '@storybook/react-vite',
  stories: ['../src/**/*.stories.tsx'],
  addons: ['@storybook/addon-a11y', '@storybook/addon-vitest'],
  core: { disableTelemetry: true },
};

export default config;
