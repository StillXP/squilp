// Expo's Metro config, which finds the workspace root by itself, wrapped so
// Storybook generates .rnstorybook/storybook.requires.ts on start (0061).
// Telemetry is off, as on the web (0060).
process.env.STORYBOOK_DISABLE_TELEMETRY ??= 'true';

const { getDefaultConfig } = require('expo/metro-config');
const { withStorybook } = require('@storybook/react-native/metro/withStorybook');

module.exports = withStorybook(getDefaultConfig(__dirname));
