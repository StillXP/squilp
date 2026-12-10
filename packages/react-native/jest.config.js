// React Native Testing Library runs on Jest with Expo's preset (decision 0061).
export default {
  preset: 'jest-expo',
  roots: ['<rootDir>/test', '<rootDir>/src'],
  // Sources import each other with .js, as Node's ES modules need (tsc, 0028).
  moduleNameMapper: { '^(\\.{1,2}/.*)\\.js$': '$1' },
};
