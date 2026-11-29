const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

const argv = process.argv.slice(2);
const option = (name, fallback) => {
  const index = argv.indexOf(name);
  return index >= 0 ? argv[index + 1] : fallback;
};
const report = option("--report", argv[0] && !argv[0].startsWith("--") ? argv[0] : process.env.I2_REPORT_DIR);
const inventoryPath = option("--inventory", path.join(__dirname, "i2-expected-inventory.json"));
const integrationJestExit = Number(option("--integration-exit", process.env.I2_INTEGRATION_JEST_EXIT));
const formalJestExit = Number(option("--formal-exit", process.env.I2_FORMAL_JEST_EXIT));

if (!report) throw new Error("report directory is required");
if (!Number.isInteger(integrationJestExit) || !Number.isInteger(formalJestExit)) {
  throw new Error("both Jest exit codes are required integers");
}

const decodeXml = (value) => value
  .replaceAll("&quot;", '"')
  .replaceAll("&apos;", "'")
  .replaceAll("&lt;", "<")
  .replaceAll("&gt;", ">")
  .replaceAll("&amp;", "&");

const parseAttributes = (source, location) => {
  const attributes = {};
  let rest = source.trim();
  while (rest) {
    const match = /^([A-Za-z_:][A-Za-z0-9_.:-]*)\s*=\s*("[^"]*"|'[^']*')\s*/.exec(rest);
    if (!match) throw new Error(`malformed XML attributes at ${location}`);
    if (Object.hasOwn(attributes, match[1])) throw new Error(`duplicate XML attribute ${match[1]} at ${location}`);
    attributes[match[1]] = decodeXml(match[2].slice(1, -1));
    rest = rest.slice(match[0].length);
  }
  return attributes;
};

const parseXml = (text, fileName) => {
  if (!text.trim()) throw new Error(`${fileName}: empty JUnit`);
  const document = { name: "#document", attrs: {}, children: [] };
  const stack = [document];
  let offset = 0;
  while (offset < text.length) {
    const open = text.indexOf("<", offset);
    if (open < 0) {
      if (text.slice(offset).trim()) throw new Error(`${fileName}: text outside root element`);
      break;
    }
    if (text.slice(offset, open).trim() && stack.length === 1) throw new Error(`${fileName}: text outside root element`);
    if (text.startsWith("<!--", open)) {
      const end = text.indexOf("-->", open + 4);
      if (end < 0) throw new Error(`${fileName}: unterminated XML comment`);
      offset = end + 3;
      continue;
    }
    if (text.startsWith("<![CDATA[", open)) {
      const end = text.indexOf("]]>", open + 9);
      if (end < 0) throw new Error(`${fileName}: unterminated CDATA`);
      offset = end + 3;
      continue;
    }
    if (text.startsWith("<?", open)) {
      const end = text.indexOf("?>", open + 2);
      if (end < 0) throw new Error(`${fileName}: unterminated XML declaration`);
      offset = end + 2;
      continue;
    }
    const close = text.indexOf(">", open + 1);
    if (close < 0) throw new Error(`${fileName}: unterminated XML tag`);
    const raw = text.slice(open + 1, close).trim();
    if (!raw || raw.startsWith("!")) throw new Error(`${fileName}: unsupported or malformed XML tag`);
    if (raw.startsWith("/")) {
      const name = raw.slice(1).trim();
      if (!/^[A-Za-z_:][A-Za-z0-9_.:-]*$/.test(name)) throw new Error(`${fileName}: malformed closing tag`);
      const current = stack.pop();
      if (stack.length === 0 || current.name !== name) throw new Error(`${fileName}: mismatched closing tag ${name}`);
    } else {
      const selfClosing = raw.endsWith("/");
      const body = selfClosing ? raw.slice(0, -1).trim() : raw;
      const nameMatch = /^([A-Za-z_:][A-Za-z0-9_.:-]*)([\s\S]*)$/.exec(body);
      if (!nameMatch) throw new Error(`${fileName}: malformed opening tag`);
      const node = { name: nameMatch[1], attrs: parseAttributes(nameMatch[2], `${fileName}:${nameMatch[1]}`), children: [] };
      stack.at(-1).children.push(node);
      if (!selfClosing) stack.push(node);
    }
    offset = close + 1;
  }
  if (stack.length !== 1) throw new Error(`${fileName}: unclosed XML tag ${stack.at(-1).name}`);
  if (document.children.length !== 1) throw new Error(`${fileName}: JUnit must contain exactly one root element`);
  return document.children[0];
};

const requiredCount = (attrs, name, location) => {
  if (!Object.hasOwn(attrs, name) || !/^\d+$/.test(attrs[name])) throw new Error(`${location}: missing or invalid ${name} count`);
  return Number(attrs[name]);
};

const optionalCount = (attrs, name, location) => {
  if (!Object.hasOwn(attrs, name)) return undefined;
  if (!/^\d+$/.test(attrs[name])) throw new Error(`${location}: invalid ${name} count`);
  return Number(attrs[name]);
};

const readJUnit = (name) => {
  const file = path.join(report, name);
  if (!fs.existsSync(file) || !fs.statSync(file).isFile()) throw new Error(`${name}: JUnit absent`);
  const root = parseXml(fs.readFileSync(file, "utf8").replace(/^\uFEFF/, ""), name);
  if (!["testsuites", "testsuite"].includes(root.name)) throw new Error(`${name}: root must be testsuites or testsuite`);
  const suites = root.name === "testsuite" ? [root] : root.children.filter((child) => child.name === "testsuite");
  if (root.name === "testsuites" && suites.length !== root.children.length) throw new Error(`${name}: unexpected element under testsuites`);
  if (suites.length === 0) throw new Error(`${name}: no testsuite elements`);

  const parsedSuites = suites.map((suite, index) => {
    const location = `${name}:testsuite[${index}]`;
    if (!suite.attrs.name) throw new Error(`${location}: suite name missing`);
    const cases = suite.children.filter((child) => child.name === "testcase");
    if (cases.length === 0) throw new Error(`${location}: empty suite`);
    const testcaseResults = cases.map((testcase, caseIndex) => {
      if (!testcase.attrs.name) throw new Error(`${location}:testcase[${caseIndex}]: name missing`);
      const statuses = testcase.children.filter((child) => ["failure", "error", "skipped"].includes(child.name));
      if (statuses.length > 1) throw new Error(`${location}:testcase[${caseIndex}]: multiple result elements`);
      return { name: testcase.attrs.name, file: testcase.attrs.file || null, status: statuses[0]?.name || "passed" };
    });
    const actual = {
      tests: testcaseResults.length,
      failures: testcaseResults.filter((item) => item.status === "failure").length,
      errors: testcaseResults.filter((item) => item.status === "error").length,
      skipped: testcaseResults.filter((item) => item.status === "skipped").length,
    };
    for (const field of ["tests", "failures", "errors"]) {
      if (requiredCount(suite.attrs, field, location) !== actual[field]) throw new Error(`${location}: declared ${field} does not match testcase content`);
    }
    const declaredSkipped = optionalCount(suite.attrs, "skipped", location);
    if (declaredSkipped !== undefined && declaredSkipped !== actual.skipped) throw new Error(`${location}: declared skipped does not match testcase content`);
    return { name: suite.attrs.name, ...actual, cases: testcaseResults };
  });

  const totals = parsedSuites.reduce((sum, suite) => ({
    tests: sum.tests + suite.tests,
    failures: sum.failures + suite.failures,
    errors: sum.errors + suite.errors,
    skipped: sum.skipped + suite.skipped,
  }), { tests: 0, failures: 0, errors: 0, skipped: 0 });
  if (root.name === "testsuites") {
    for (const field of ["tests", "failures", "errors"]) {
      const declared = optionalCount(root.attrs, field, `${name}:testsuites`);
      if (declared !== undefined && declared !== totals[field]) throw new Error(`${name}: root ${field} does not match suite sum`);
    }
    const declaredSkipped = optionalCount(root.attrs, "skipped", `${name}:testsuites`);
    if (declaredSkipped !== undefined && declaredSkipped !== totals.skipped) throw new Error(`${name}: root skipped does not match suite content`);
  }
  return { suiteCount: parsedSuites.length, ...totals, suites: parsedSuites };
};

const digestNames = (cases) => crypto.createHash("sha256")
  .update(`${cases.map((item) => item.name).sort().join("\n")}\n`)
  .digest("hex");

const compareInventory = (actual, expected, label) => {
  const errors = [];
  if (actual.suiteCount !== expected.suiteCount) errors.push(`${label}: expected ${expected.suiteCount} suites, observed ${actual.suiteCount}`);
  if (actual.tests !== expected.caseCount) errors.push(`${label}: expected ${expected.caseCount} cases, observed ${actual.tests}`);
  const actualByName = new Map();
  for (const suite of actual.suites) {
    if (actualByName.has(suite.name)) errors.push(`${label}: duplicate suite name ${suite.name}`);
    actualByName.set(suite.name, suite);
  }
  for (const suite of expected.suites) {
    const observed = actualByName.get(suite.name);
    if (!observed) {
      errors.push(`${label}: expected suite omitted: ${suite.name}`);
      continue;
    }
    if (observed.tests !== suite.tests) errors.push(`${label}: ${suite.name}: expected ${suite.tests} cases, observed ${observed.tests}`);
    if (digestNames(observed.cases) !== suite.caseNamesSha256) errors.push(`${label}: ${suite.name}: testcase identifier inventory mismatch`);
    actualByName.delete(suite.name);
  }
  for (const name of actualByName.keys()) errors.push(`${label}: unexpected suite: ${name}`);
  return errors;
};

const readCoverage = () => {
  const file = path.join(report, "coverage/coverage-summary.json");
  if (!fs.existsSync(file)) throw new Error("coverage summary absent");
  const value = JSON.parse(fs.readFileSync(file, "utf8"));
  if (!value.total) throw new Error("coverage summary is incomplete");
  for (const name of ["statements", "branches", "functions", "lines"]) {
    const metric = value.total[name];
    if (!metric || !["total", "covered", "pct"].every((key) => Number.isFinite(metric[key]))) throw new Error(`coverage metric ${name} is incomplete`);
  }
  return value.total;
};

let output;
try {
  const inventory = JSON.parse(fs.readFileSync(inventoryPath, "utf8"));
  const integration = readJUnit("junit-integration.xml");
  const consolidated = readJUnit("junit.xml");
  const inventoryErrors = [
    ...compareInventory(integration, inventory.executions.integration, "integration"),
    ...compareInventory(consolidated, inventory.executions.consolidated, "consolidated"),
  ];
  const coverage = readCoverage();
  const coverageGate = ["statements", "branches", "functions", "lines"].every((name) => coverage[name].pct >= 80);
  const integrationFunctional = inventoryErrors.every((item) => !item.startsWith("integration:"))
    && integration.tests > 0 && integration.failures === 0 && integration.errors === 0 && integration.skipped === 0
    && integrationJestExit === 0;
  const functional = inventoryErrors.every((item) => !item.startsWith("consolidated:"))
    && consolidated.tests > 0 && consolidated.failures === 0 && consolidated.errors === 0 && consolidated.skipped === 0
    && formalJestExit === 0;
  output = {
    inventory: { path: inventoryPath, version: inventory.version, provenance: inventory.provenance, errors: inventoryErrors },
    jestExit: { integration: integrationJestExit, consolidated: formalJestExit },
    integration, consolidated, coverage, integrationFunctional, functional, coverageGate,
  };
} catch (error) {
  output = {
    inventory: { path: inventoryPath, errors: [error.message] },
    jestExit: { integration: integrationJestExit, consolidated: formalJestExit },
    integration: null, consolidated: null, coverage: null,
    integrationFunctional: false, functional: false, coverageGate: false,
  };
}

fs.writeFileSync(path.join(report, "evaluated-results.json"), `${JSON.stringify(output, null, 2)}\n`);
process.stdout.write(`integration_result=${output.integrationFunctional ? "PASS" : "FAIL"}\n`);
process.stdout.write(`functional_result=${output.functional ? "PASS" : "FAIL"}\n`);
process.stdout.write(`coverage_gate=${output.coverageGate ? "PASS" : "FAIL"}\n`);
for (const error of output.inventory.errors || []) process.stdout.write(`evaluation_error=${error}\n`);
if (!(output.integrationFunctional && output.functional && output.coverageGate)) process.exitCode = 1;

module.exports = { parseXml, readJUnit, compareInventory, digestNames };
