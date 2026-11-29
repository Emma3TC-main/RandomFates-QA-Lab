const path = require("path");

const workspaceRoot = path.resolve(__dirname, "../..");
const defaultReportRoot = path.join(
  workspaceRoot,
  "reports/backend/integration/current",
);
const reportRoot = process.env.I2_REPORT_DIR || defaultReportRoot;

module.exports = {
  preset: "ts-jest",
  testEnvironment: "node",
  rootDir: ".",
  testMatch: ["<rootDir>/tests/i2/integration/**/*.spec.ts"],
  setupFiles: ["<rootDir>/tests/i2/setup/isolate-environment.cjs"],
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
        outputName: "junit-integration.xml",
        suiteName: "RandomFates I2 integration",
        addFileAttribute: "true",
      },
    ],
  ],
  collectCoverageFrom: [
    "src/**/*.ts",
    "!src/generated/**",
    "!src/server.ts",
    "!src/types/**/*.d.ts",
  ],
  coverageDirectory: path.join(reportRoot, "coverage-integration"),
  coverageReporters: ["json", "json-summary", "lcov", "text"],
};

