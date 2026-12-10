// Expo's Metro config, which finds the workspace root by itself, wrapped so
// Storybook generates .rnstorybook/storybook.requires.ts on start (0061).
// Telemetry is off, as on the web (0060).
process.env.STORYBOOK_DISABLE_TELEMETRY ??= 'true';

const { getDefaultConfig } = require('expo/metro-config');
const { withStorybook } = require('@storybook/react-native/metro/withStorybook');

const config = getDefaultConfig(__dirname);

// @squilp/react-native's sources import each other with .js, as tsc needs for
// Node's ES modules (0028). Stories load those sources, so a relative .js
// import that finds no file tries again without the extension (0067).
config.resolver.resolveRequest = (context, moduleName, platform) => {
  try {
    return context.resolveRequest(context, moduleName, platform);
  } catch (error) {
    if (!/^\.{1,2}\/.*\.js$/.test(moduleName)) throw error;
    return context.resolveRequest(context, moduleName.slice(0, -3), platform);
  }
};

module.exports = withStorybook(config);
