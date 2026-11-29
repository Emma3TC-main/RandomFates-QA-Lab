const path = require("path");

const workspaceRoot = path.resolve(__dirname, "../..");
const reportRoot = process.env.I3_REPORT_DIR || path.join(workspaceRoot, "reports/backend/integration/current-i3");

module.exports = {
  preset: "ts-jest",
  testEnvironment: "node",
  rootDir: ".",
  testMatch: ["<rootDir>/tests/i3/integration/**/*.spec.ts"],
  setupFiles: ["<rootDir>/tests/i3/setup/isolate-environment.cjs"],
  maxWorkers: 1,
  clearMocks: true,
  restoreMocks: true,
  testTimeout: 60000,
  reporters: [
    "default",
    ["jest-junit", {
      outputDirectory: reportRoot,
      outputName: "junit-i3.xml",
      suiteName: "RandomFates I3 concurrency and integrity",
      addFileAttribute: "true",
    }],
  ],
};
