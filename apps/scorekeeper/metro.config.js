// Expo's Metro config, which finds the workspace root by itself. As in the
// native Storybook (0061, 0067): @squilp/react-native is loaded from its source,
// and a relative .js import that finds no file tries again without it.
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);
const squilpSource = require.resolve('../../packages/react-native/src/index.ts');

config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (moduleName === '@squilp/react-native') return { type: 'sourceFile', filePath: squilpSource };
  try {
    return context.resolveRequest(context, moduleName, platform);
  } catch (error) {
    if (!/^\.{1,2}\/.*\.js$/.test(moduleName)) throw error;
    return context.resolveRequest(context, moduleName.slice(0, -3), platform);
  }
};

module.exports = config;
