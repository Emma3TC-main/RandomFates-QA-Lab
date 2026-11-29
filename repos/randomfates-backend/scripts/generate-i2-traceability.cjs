const fs = require("fs");
const path = require("path");

const report = process.argv[2] || process.env.I2_REPORT_DIR;
if (!report) throw new Error("report directory is required");
const evaluationFile = path.join(report, "evaluated-results.json");
if (!fs.existsSync(evaluationFile)) throw new Error("evaluated-results.json is required");
const evaluation = JSON.parse(fs.readFileSync(evaluationFile, "utf8"));
if (!evaluation.integrationFunctional || !evaluation.functional) throw new Error("traceability requires valid integration and consolidated JUnit results");

const integrationExpected = [
  "I2-HEALTH-001", "I2-API-001", "I2-AUTH-001", "I2-AUTH-002", "I2-AUTH-003", "I2-AUTH-004", "I2-AUTH-005",
  "I2-RAF-001", "I2-PAR-001", "I2-EXE-001", "I2-PC-RAF-005", "I2-PC-API-002",
  "I2-BILL-001", "I2-BILL-002", "I2-ADM-001", "I2-ADM-002", "I2-PC-SEC-005", "I2-PC-BILL-005",
  "I2-AUTH-006", "I2-AUTH-007", "I2-USER-001", "I2-OTP-CLEANUP-001",
  "I2-BILL-003", "I2-BILL-004", "I2-ADM-003",
  "I2-RAF-002", "I2-PAR-002", "I2-PRI-001", "I2-EXE-002", "I2-RES-001",
  "I2-R2-RAF-003", "I2-R2-EXE-003", "I2-R2-RES-002", "I2-R2-RESOURCES-001", "I2-R2-ENT-001", "I2-R2-BILL-005", "I2-R2-AUTH-008", "I2-R2-USER-002",
];
const unitExpected = Array.from({ length: 9 }, (_, index) => `I2-R2-UNIT-${String(index + 1).padStart(3, "0")}`);
const allExpected = [...integrationExpected, ...unitExpected];
const idPattern = /\bI2-(?:[A-Z0-9]+-)+\d{3}\b/g;

const normalizeFile = (value) => {
  if (!value) return "NO REGISTRADO";
  const marker = value.indexOf("tests/");
  return marker >= 0 ? value.slice(marker) : value;
};

const extract = (execution, junitFile) => execution.suites.flatMap((suite) => suite.cases.flatMap((testcase) => {
  const ids = [...testcase.name.matchAll(idPattern)].map((match) => match[0]);
  return ids.map((id) => ({
    id,
    objective: testcase.name.slice(testcase.name.indexOf(id) + id.length).trim(),
    type: normalizeFile(testcase.file).includes("tests/i2/unit/") ? "unitaria complementaria R2" : "integración API/Prisma/PostgreSQL",
    file: normalizeFile(testcase.file),
    suite: suite.name,
    result: testcase.status === "passed" ? "PASS" : testcase.status.toUpperCase(),
    junit: `${junitFile} :: ${suite.name} :: ${testcase.name}`,
    evidence: `${junitFile}; evaluated-results.json; SHA-256 en artifact-manifest.sha256`,
  }));
}));

const related = (id) => {
  if (id === "I2-PC-SEC-005") return "F-004; CR-04; CR-06 (hallazgo abierto, no aceptación)";
  if (id === "I2-PC-BILL-005" || id === "I2-R2-ENT-001") return "F-005; reglas de entitlement";
  if (id === "I2-PC-RAF-005") return "F-002; transiciones de estado";
  if (id === "I2-PC-API-002") return "F-001; validación de entrada";
  if (id === "I2-RES-001" || id === "I2-R2-RES-002") return "F-003/F-006; CR-05 (caracterización, no cierre)";
  if (id === "I2-R2-UNIT-009") return "Claims JWT obligatorios; CR-06 (hallazgo abierto)";
  if (id.startsWith("I2-R2-UNIT-00")) return Number(id.slice(-3)) <= 2 ? "TP-04; configuración controlada" : "TP-07; adaptadores con dobles locales, sin I/O externo";
  if (id.includes("EXE") || id.includes("RES") || id.includes("RAF") || id.includes("PAR") || id.includes("PRI")) return "CR-02; CR-05; integridad/estado/propiedad";
  if (id.includes("AUTH") || id.includes("ADM") || id.includes("USER") || id.includes("OTP")) return "CR-02; CR-06; autenticación/autorización/MFA";
  if (id.includes("BILL")) return "CR-02; pagos sandbox/entitlements";
  if (id.includes("HEALTH")) return "TP-04; ambiente I2";
  return "CR-09; contrato API y trazabilidad";
};

const integration = extract(evaluation.integration, "junit-integration.xml");
const consolidated = extract(evaluation.consolidated, "junit.xml");
const duplicates = (entries) => [...new Set(entries.map((entry) => entry.id).filter((id, index, ids) => ids.indexOf(id) !== index))];
const exact = (observed, expected, label) => {
  const observedIds = [...new Set(observed.map((entry) => entry.id))].sort();
  const expectedIds = [...expected].sort();
  const missing = expectedIds.filter((id) => !observedIds.includes(id));
  const unexpected = observedIds.filter((id) => !expectedIds.includes(id));
  if (missing.length || unexpected.length) throw new Error(`${label} ID mismatch; missing=${missing.join(",") || "none"}; unexpected=${unexpected.join(",") || "none"}`);
};

if (duplicates(integration).length) throw new Error(`duplicate I2 IDs in integration JUnit: ${duplicates(integration).join(",")}`);
if (duplicates(consolidated).length) throw new Error(`duplicate I2 IDs in consolidated JUnit: ${duplicates(consolidated).join(",")}`);
exact(integration, integrationExpected, "integration");
exact(consolidated, allExpected, "consolidated");
if (integration.length !== 38 || consolidated.length !== 47) throw new Error(`unexpected I2 cardinality: integration=${integration.length}; consolidated=${consolidated.length}`);

const consolidatedById = new Map(consolidated.map((entry) => [entry.id, entry]));
const catalog = allExpected.map((id) => ({ ...consolidatedById.get(id), related: related(id) }));
const inventoryOutput = {
  schemaVersion: 1,
  provenance: evaluation.inventory.provenance,
  integration: { suites: evaluation.integration.suiteCount, cases: evaluation.integration.tests, uniqueI2Cases: integration.length },
  consolidated: { suites: evaluation.consolidated.suiteCount, cases: evaluation.consolidated.tests, uniqueI2Cases: catalog.length },
  overlapPolicy: "Los 38 IDs de integración se cuentan una sola vez; sus repeticiones entre los dos JUnit son dos observaciones del mismo caso, no casos nuevos.",
  cases: catalog,
};
fs.writeFileSync(path.join(report, "i2-case-inventory.json"), `${JSON.stringify(inventoryOutput, null, 2)}\n`);

const escape = (value) => String(value).replaceAll("|", "\\|").replaceAll("\n", " ");
const lines = [
  "# Catálogo trazable de casos I2-R3",
  "",
  `Procedencia controlada: ${evaluation.inventory.provenance.basis}`,
  "",
  `Universo I2: **38 casos de integración + 9 unitarios complementarios = 47 IDs únicos**. Universo consolidado: **${evaluation.consolidated.tests} casos en ${evaluation.consolidated.suiteCount} suites**. Los 38 casos de integración reaparecen en el consolidado, pero no se duplican en este catálogo.`,
  "",
  "| ID | Objetivo | Tipo | Archivo de origen | Suite | Resultado real | Referencia JUnit | Requisito/hallazgo | Evidencia verificable |",
  "|---|---|---|---|---|---|---|---|---|",
  ...catalog.map((item) => `| \`${item.id}\` | ${escape(item.objective)} | ${escape(item.type)} | \`${escape(item.file)}\` | ${escape(item.suite)} | ${item.result} | ${escape(item.junit)} | ${escape(item.related)} | ${escape(item.evidence)} |`),
  "",
];
fs.writeFileSync(path.join(report, "traceability-catalog.md"), `${lines.join("\n")}\n`);
process.stdout.write(`integration_i2_cases=${integration.length}\nconsolidated_i2_unique_cases=${catalog.length}\ntraceability_result=PASS\n`);
