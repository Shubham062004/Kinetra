module.exports = {
  preset: 'jest-expo',
  testMatch: ['<rootDir>/tests/*.test.cjs'],
  moduleNameMapper: { '^@/(.*)$': '<rootDir>/src/$1' },
};
