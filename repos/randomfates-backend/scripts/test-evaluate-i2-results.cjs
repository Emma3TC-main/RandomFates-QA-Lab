const crypto = require("crypto");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawnSync } = require("child_process");

const evaluator = path.join(__dirname, "evaluate-i2-results.cjs");
const temporary = fs.mkdtempSync(path.join(os.tmpdir(), "randomfates-i2-evaluator-"));
const hashNames = (names) => crypto.createHash("sha256")
  .update(`${[...names].sort().join("\n")}\n`)
  .digest("hex");
const suite = (name, cases, rootSkipped = true) => {
  const failures = cases.filter((item) => item.status === "failure").length;
  const errors = cases.filter((item) => item.status === "error").length;
  const skipped = cases.filter((item) => item.status === "skipped").length;
  const skippedAttribute = rootSkipped ? ` skipped="${skipped}"` : "";
  return `<testsuite name="${name}" tests="${cases.length}" failures="${failures}" errors="${errors}"${skippedAttribute}>${cases.map((item) => `<testcase name="${item.name}" file="${item.file || `${name}.spec.ts`}">${item.status && item.status !== "passed" ? `<${item.status}/>` : ""}</testcase>`).join("")}</testsuite>`;
};
const document = (suites, root = true, declareSkipped = true) => {
  if (!root) return `<?xml version="1.0"?>${suite(suites[0].name, suites[0].cases, suites[0].suiteDeclaresSkipped !== false)}`;
  const tests = suites.reduce((sum, item) => sum + item.cases.length, 0);
  const failures = suites.flatMap((item) => item.cases).filter((item) => item.status === "failure").length;
  const errors = suites.flatMap((item) => item.cases).filter((item) => item.status === "error").length;
  const skipped = suites.flatMap((item) => item.cases).filter((item) => item.status === "skipped").length;
  return `<?xml version="1.0"?><testsuites tests="${tests}" failures="${failures}" errors="${errors}"${declareSkipped ? ` skipped="${skipped}"` : ""}>${suites.map((item) => suite(item.name, item.cases, item.suiteDeclaresSkipped !== false)).join("")}</testsuites>`;
};
const inventory = (integrationSuites, consolidatedSuites) => ({
  version: "synthetic-r3",
  provenance: { basis: "temporary evaluator negative-test fixture" },
  executions: {
    integration: {
      suiteCount: integrationSuites.length,
      caseCount: integrationSuites.reduce((sum, item) => sum + item.cases.length, 0),
      suites: integrationSuites.map((item) => ({ name: item.name, tests: item.cases.length, caseNamesSha256: hashNames(item.cases.map((entry) => entry.name)) })),
    },
    consolidated: {
      suiteCount: consolidatedSuites.length,
      caseCount: consolidatedSuites.reduce((sum, item) => sum + item.cases.length, 0),
      suites: consolidatedSuites.map((item) => ({ name: item.name, tests: item.cases.length, caseNamesSha256: hashNames(item.cases.map((entry) => entry.name)) })),
    },
  },
});

const passingIntegration = [{ name: "integration-a", cases: [{ name: "I2-A-001 passes" }] }];
const passingConsolidated = [
  { name: "integration-a", cases: [{ name: "I2-A-001 passes" }] },
  { name: "unit-a", cases: [{ name: "I2-R2-UNIT-001 passes" }] },
];
const fullCoverage = Object.fromEntries(["statements", "branches", "functions", "lines"].map((name) => [name, { total: 10, covered: 9, skipped: 0, pct: 90 }]));

const run = (name, mutate, expectedStatus, expectedText) => {
  const directory = path.join(temporary, name);
  fs.mkdirSync(path.join(directory, "coverage"), { recursive: true });
  const state = {
    integrationSuites: structuredClone(passingIntegration),
    consolidatedSuites: structuredClone(passingConsolidated),
    integrationXml: null,
    consolidatedXml: null,
    expectedIntegration: structuredClone(passingIntegration),
    expectedConsolidated: structuredClone(passingConsolidated),
    coverage: structuredClone(fullCoverage),
    integrationExit: 0,
    formalExit: 0,
  };
  mutate(state);
  fs.writeFileSync(path.join(directory, "junit-integration.xml"), state.integrationXml || document(state.integrationSuites));
  fs.writeFileSync(path.join(directory, "junit.xml"), state.consolidatedXml || document(state.consolidatedSuites));
  fs.writeFileSync(path.join(directory, "coverage/coverage-summary.json"), JSON.stringify({ total: state.coverage }));
  const inventoryFile = path.join(directory, "inventory.json");
  fs.writeFileSync(inventoryFile, JSON.stringify(inventory(state.expectedIntegration, state.expectedConsolidated)));
  const result = spawnSync(process.execPath, [evaluator, "--report", directory, "--inventory", inventoryFile, "--integration-exit", String(state.integrationExit), "--formal-exit", String(state.formalExit)], { encoding: "utf8" });
  const diagnostic = `${result.stdout}\n${result.stderr}`;
  if (result.status !== expectedStatus) throw new Error(`${name}: expected exit ${expectedStatus}, observed ${result.status}; ${diagnostic}`);
  if (expectedText && !diagnostic.includes(expectedText)) throw new Error(`${name}: expected diagnostic ${expectedText}; ${diagnostic}`);
  process.stdout.write(`evaluator_case=${name}: PASS; evaluator_exit=${result.status}\n`);
};

try {
  run("positive-multi-suite-and-single-suite", (state) => {
    state.integrationXml = document(state.integrationSuites, false);
  }, 0, "functional_result=PASS");
  run("skip-without-root-skipped", (state) => {
    state.integrationSuites[0].cases[0].status = "skipped";
    state.integrationSuites[0].suiteDeclaresSkipped = false;
    state.integrationXml = document(state.integrationSuites, true, false);
  }, 1, "integration_result=FAIL");
  run("omitted-case", (state) => {
    state.integrationSuites[0].cases = [];
    state.integrationXml = '<testsuite name="integration-a" tests="0" failures="0" errors="0" skipped="0"></testsuite>';
  }, 1, "empty suite");
  run("omitted-suite", (state) => {
    state.expectedIntegration.push({ name: "integration-b", cases: [{ name: "I2-B-001 expected" }] });
  }, 1, "expected 2 suites");
  run("jest-error-element", (state) => {
    state.consolidatedSuites[1].cases[0].status = "error";
  }, 1, "functional_result=FAIL");
  run("malformed-junit", (state) => {
    state.integrationXml = '<testsuites><testsuite name="broken"></testsuites>';
  }, 1, "mismatched closing tag");
  run("integration-fail-consolidated-pass", (state) => {
    state.integrationSuites[0].cases[0].status = "failure";
  }, 1, "integration_result=FAIL");
  run("nonzero-jest-exit", (state) => {
    state.formalExit = 2;
  }, 1, "functional_result=FAIL");
  run("coverage-gate-fail", (state) => {
    state.coverage.branches = { total: 10, covered: 7, skipped: 0, pct: 70 };
  }, 1, "coverage_gate=FAIL");
} finally {
  fs.rmSync(temporary, { recursive: true, force: true });
}
