// The same Jest setup as @squilp/react-native's (decision records 0061 and 0084).
export default {
  preset: 'jest-expo',
  roots: ['<rootDir>/src'],
  // Sources import each other with .js, as Node's ES modules need (tsc, 0028).
  moduleNameMapper: { '^(\\.{1,2}/.*)\\.js$': '$1' },
};
