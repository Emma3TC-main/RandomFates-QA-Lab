const baseConfig = require("./jest.unit.config.cjs");

module.exports = {
  ...baseConfig,
  coverageDirectory:
    "<rootDir>/../../reports/backend/unit/runs/2026-11-21-remediation-01/coverage",
  reporters: [
    "default",
    [
      "jest-junit",
      {
        outputDirectory:
          "<rootDir>/../../reports/backend/unit/runs/2026-11-21-remediation-01",
        outputName: "junit.xml",
        suiteName: "RandomFates backend I1-A remediation unit tests",
        includeConsoleOutput: "false",
      },
    ],
  ],
};
