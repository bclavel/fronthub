const nextJest = require('next/jest')

const createJestConfig = nextJest({
  // Provide the path to your Next.js app to load next.config.js and .env files in your test environment
  dir: './',
})

// Add any custom config to be passed to Jest
const customJestConfig = {
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  testEnvironment: 'jest-environment-jsdom',
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  testEnvironmentOptions: {
    customExportConditions: ['node', 'node-addons'],
  },
  testMatch: [
    '**/__tests__/**/*.[jt]s?(x)',
    '**/?(*.)+(spec|test).[jt]s?(x)'
  ],
  transformIgnorePatterns: [
    '/node_modules/(?!(' +
      'bson|' +
      'mongodb|' +
      'mongodb-memory-server|' +
      '@mongodb-js|' +
      'ip-address|' +
      'socks|' +
      'tr46|' +
      'webidl-conversions|' +
      'whatwg-url|' +
      'punycode|' +
      'sparse-bitfield|' +
      'react-pdf|' +
      'pdfjs-dist' +
    ')/).*/',
  ],
  testPathIgnorePatterns: [
    '/node_modules/',
    '/.next/',
  ],
}

// createJestConfig is exported this way to ensure that next/jest can load the Next.js config which is async
module.exports = createJestConfig(customJestConfig)
