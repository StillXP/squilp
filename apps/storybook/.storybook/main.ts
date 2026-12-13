import type { StorybookConfig } from '@storybook/react-vite';
import { fileURLToPath } from 'node:url';

// Web only (0018). Component stories sit beside their components in
// @squilp/react and VolleyXP's @volleyxp/react, so TurboSnap traces them to
// the code (0067, 0084).
const config: StorybookConfig = {
  framework: '@storybook/react-vite',
  stories: ['../src/**/*.stories.tsx', '../../../packages/react/src/**/*.stories.tsx', '../../../packages/volleyxp-react/src/**/*.stories.tsx'],
  addons: ['@storybook/addon-a11y', '@storybook/addon-vitest'],
  core: { disableTelemetry: true },
  // VolleyXP's components import Squilp by name: point it at the same source
  // Squilp's own stories use, so there is one copy of each component and style.
  viteFinal: (vite) => ({
    ...vite,
    resolve: {
      ...vite.resolve,
      alias: { ...(vite.resolve?.alias as Record<string, string> | undefined), '@squilp/react': fileURLToPath(new URL('../../../packages/react/src/index.ts', import.meta.url)) },
    },
  }),
};

export default config;
