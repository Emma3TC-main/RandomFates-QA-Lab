const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawnSync } = require("child_process");

const root = path.resolve(__dirname, "..");
const canonical = JSON.parse(fs.readFileSync(path.join(root, "docs/api/openapi.json"), "utf8"));
const temporary = fs.mkdtempSync(path.join(os.tmpdir(), "randomfates-openapi-negative-"));
const cases = [
  ["missing-path-parameter", "path parameter set mismatch", (doc) => { doc.paths["/raffles/{id}"].get.parameters = []; }],
  ["missing-request-body", "validated request body missing", (doc) => { delete doc.paths["/auth/register"].post.requestBody; }],
  ["wrong-success-status", "actual success status 201 missing", (doc) => { delete doc.paths["/auth/register"].post.responses["201"]; }],
  ["wrong-security", "bearer security mismatch", (doc) => { doc.paths["/users"].get.security = []; }],
  ["broken-schema-ref", "unresolved ref #/components/schemas/Missing", (doc) => { doc.paths["/health"].get.responses["200"].content["application/json"].schema.$ref = "#/components/schemas/Missing"; }],
  ["missing-prefix-metadata", "API_PREFIX default/source metadata missing", (doc) => { delete doc["x-configurable-prefixes"]; }],
  ["missing-required-property", "Zod required property set mismatch", (doc) => { doc.components.schemas.RegisterRequest.required = ["email"]; }],
  ["wrong-unknown-key-semantics", "additionalProperties:false falsely describes rejection", (doc) => { doc.components.schemas.CreateRaffleRequest.additionalProperties = false; }],
  ["wrong-query-constraint", "query limit.maximum mismatch", (doc) => { doc.paths["/raffles"].get.parameters.find((item) => item.name === "limit").schema.maximum = 99; }],
  ["wrong-public-dto", "public DTO mismatch", (doc) => { doc.paths["/public/results/{verificationHash}"].get.responses["200"].content["application/json"].schema.properties.data.$ref = "#/components/schemas/Result"; }],
  ["missing-auth-error", "401 response missing", (doc) => { delete doc.paths["/users"].get.responses["401"]; }],
  ["wrong-rate-quota", "rate policy authRateLimit: quota mismatch", (doc) => { doc["x-rate-limit-policies"].authRateLimit.quota = 11; }],
  ["wrong-rate-window", "rate policy otpRateLimit: windowMs mismatch", (doc) => { doc["x-rate-limit-policies"].otpRateLimit.windowMs = 1; }],
  ["wrong-execution-result", "Execution.result DTO mismatch", (doc) => { doc.components.schemas.Execution.properties.result = {}; }],
  ["wrong-result-execution", "Result.execution DTO mismatch", (doc) => { doc.components.schemas.Result.properties.execution = {}; }],
  ["wrong-result-winners", "Result.winners DTO mismatch", (doc) => { doc.components.schemas.Result.properties.winners.items = { type: "object" }; }],
  ["wrong-execution-events", "Execution.events DTO mismatch", (doc) => { doc.components.schemas.Execution.properties.events.items = { type: "object" }; }],
  ["missing-payment-subscription", "Payment.subscription DTO mismatch", (doc) => { delete doc.components.schemas.Payment.properties.subscription; }],
  ["missing-paypal-subscription-user", "PayPal subscription.user DTO mismatch", (doc) => { delete doc.components.schemas.SubscriptionSummary.properties.user; }],
  ["wrong-paypal-already-captured", "PayPalCapture.alreadyCaptured conditional DTO mismatch", (doc) => { doc.components.schemas.PayPalCapture.properties.alreadyCaptured = { type: "boolean" }; }],
];

try {
  for (const [name, expectedDiagnostic, mutate] of cases) {
    const document = structuredClone(canonical);
    mutate(document);
    const file = path.join(temporary, `${name}.json`);
    fs.writeFileSync(file, `${JSON.stringify(document)}\n`);
    const result = spawnSync(process.execPath, [path.join(__dirname, "check-openapi-i2.cjs"), "--document", file], { encoding: "utf8" });
    const diagnostic = `${result.stdout}\n${result.stderr}`;
    if (result.status === 0) throw new Error(`negative mutation was not detected: ${name}`);
    if (!diagnostic.includes(expectedDiagnostic)) throw new Error(`negative mutation produced the wrong diagnostic: ${name}; expected=${expectedDiagnostic}`);
    process.stdout.write(`negative=${name}: PASS; exit=${result.status}; diagnostic=${expectedDiagnostic}\n`);
  }
} finally {
  fs.rmSync(temporary, { recursive: true, force: true });
}
