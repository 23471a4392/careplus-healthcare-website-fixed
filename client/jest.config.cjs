const path = require('path');

module.exports = {
  testEnvironment: 'node',
  roots: ['<rootDir>/src'],
  testMatch: ['**/*.test.ts'],
  moduleDirectories: ['node_modules', path.resolve(__dirname, '../node_modules'), path.resolve(__dirname, '../server/node_modules')],
  transform: {
    '^.+\.tsx?$': [
      path.resolve(__dirname, '../server/node_modules/ts-jest'),
      {
        tsconfig: {
          module: 'CommonJS',
          moduleResolution: 'Node',
          esModuleInterop: true,
          isolatedModules: true
        }
      }
    ]
  }
};
