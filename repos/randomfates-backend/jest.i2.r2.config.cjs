const path = require("path");

const workspaceRoot = path.resolve(__dirname, "../..");
const defaultReportRoot = path.join(
  workspaceRoot,
  "reports/backend/integration/current",
);
const reportRoot = process.env.I2_REPORT_DIR || defaultReportRoot;

/** @type {import('jest').Config} */
module.exports = {
  preset: "ts-jest",
  testEnvironment: "node",
  rootDir: ".",
  testMatch: [
    "<rootDir>/tests/i2/integration/**/*.spec.ts",
    "<rootDir>/tests/i2/unit/**/*.spec.ts",
    "<rootDir>/tests/unit/**/*.spec.ts",
    "<rootDir>/tests/i1b/unit/**/*.spec.ts",
  ],
  testPathIgnorePatterns: [
    "<rootDir>/tests/i1b/unit/infrastructure/security/jwt.service.spec.ts",
  ],
  setupFiles: ["<rootDir>/tests/i2/setup/isolate-environment.cjs"],
  setupFilesAfterEnv: ["<rootDir>/tests/guards/forbid-external-io.ts"],
  globalSetup: "<rootDir>/scripts/i2-jest-global-setup.cjs",
  globalTeardown: "<rootDir>/scripts/i2-jest-global-teardown.cjs",
  maxWorkers: 1,
  clearMocks: true,
  restoreMocks: true,
  testTimeout: 30000,
  reporters: [
    "default",
    [
      "jest-junit",
      {
        outputDirectory: reportRoot,
        outputName: "junit.xml",
        suiteName: "RandomFates I2-R2 consolidated",
        addFileAttribute: "true",
        includeConsoleOutput: "false",
      },
    ],
  ],
  collectCoverageFrom: [
    "src/**/*.ts",
    "!src/generated/**",
    "!src/server.ts",
    "!src/types/**/*.d.ts",
  ],
  coverageDirectory: path.join(reportRoot, "coverage"),
  coverageReporters: ["json", "json-summary", "lcov", "text"],
  coverageThreshold: {
    global: {
      statements: 80,
      branches: 80,
      functions: 80,
      lines: 80,
    },
  },
};
