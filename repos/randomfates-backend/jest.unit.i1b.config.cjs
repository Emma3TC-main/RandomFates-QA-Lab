const baseConfig = require("./jest.unit.config.cjs");

const runDirectory =
  "<rootDir>/../../reports/backend/unit/runs/2026-11-26-i1b-01";

/** @type {import('jest').Config} */
module.exports = {
  ...baseConfig,
  displayName: "RandomFates backend I1-B",
  testMatch: ["<rootDir>/tests/i1b/unit/**/*.spec.ts"],
  moduleNameMapper: {
    ...(baseConfig.moduleNameMapper || {}),
    "(?:^|/)config/env$": "<rootDir>/tests/i1b/fixtures/security.fixture.ts",
  },
  collectCoverageFrom: [
    "src/infrastructure/security/jwt.service.ts",
    "src/shared/middlewares/auth.middleware.ts",
    "src/shared/middlewares/admin-security.middleware.ts",
  ],
  coverageDirectory: `${runDirectory}/coverage`,
  reporters: [
    "default",
    [
      "jest-junit",
      {
        outputDirectory: runDirectory,
        outputName: "junit.xml",
        suiteName: "RandomFates backend I1-B unit tests",
        includeConsoleOutput: "false",
      },
    ],
  ],
};
