/** @type {import('jest').Config} */
module.exports = {
  rootDir: ".",
  testEnvironment: "node",
  testMatch: ["<rootDir>/tests/unit/**/*.spec.ts"],
  transform: {
    "^.+\\.tsx?$": [
      "ts-jest",
      {
        tsconfig: "<rootDir>/tsconfig.test.json",
        diagnostics: true,
      },
    ],
  },
  resolver: "<rootDir>/tests/guards/forbid-external-imports.cjs",
  setupFilesAfterEnv: ["<rootDir>/tests/guards/forbid-external-io.ts"],
  clearMocks: true,
  restoreMocks: true,
  collectCoverageFrom: [
    "src/modules/executions/engine/random-engine.ts",
    "src/shared/utils/{tokens,otp,async-handler}.ts",
    "src/shared/dto/api-response.ts",
    "src/shared/exceptions/http.exception.ts",
    "src/shared/validators/common.schemas.ts",
    "src/modules/{auth,billing,executions,participants,prizes,raffles,users}/validators/*.schemas.ts",
  ],
  coverageDirectory: "<rootDir>/../../reports/backend/unit/coverage",
  coverageProvider: "v8",
  coverageReporters: [
    "text",
    "json",
    "json-summary",
    "lcov",
    ["html", { subdir: "html" }],
  ],
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80,
    },
  },
  reporters: [
    "default",
    [
      "jest-junit",
      {
        outputDirectory: "<rootDir>/../../reports/backend/unit",
        outputName: "junit.xml",
        suiteName: "RandomFates backend I1-A unit tests",
        includeConsoleOutput: "false",
      },
    ],
  ],
};
