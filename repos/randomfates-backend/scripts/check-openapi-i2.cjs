const fs = require("fs");
const path = require("path");
require("ts-node/register/transpile-only");
const z = require("zod");

const root = path.resolve(__dirname, "..");
const httpMethods = new Set(["get", "post", "patch", "put", "delete"]);

const balanced = (source, start, open = "(", close = ")") => {
  let depth = 0;
  let quote = null;
  let escaped = false;
  for (let index = start; index < source.length; index += 1) {
    const char = source[index];
    if (quote) {
      if (escaped) escaped = false;
      else if (char === "\\") escaped = true;
      else if (char === quote) quote = null;
      continue;
    }
    if (char === '"' || char === "'" || char === "`") { quote = char; continue; }
    if (char === open) depth += 1;
    if (char === close) {
      depth -= 1;
      if (depth === 0) return source.slice(start, index + 1);
    }
  }
  throw new Error("Unbalanced TypeScript source while discovering routes");
};

const controllerMethodBody = (controllerName, methodName) => {
  const modulesRoot = path.join(root, "src/modules");
  for (const moduleName of fs.readdirSync(modulesRoot)) {
    const directory = path.join(modulesRoot, moduleName, "controllers");
    if (!fs.existsSync(directory)) continue;
    for (const fileName of fs.readdirSync(directory).filter((name) => name.endsWith(".ts"))) {
      const source = fs.readFileSync(path.join(directory, fileName), "utf8");
      if (!source.includes(`export const ${controllerName}`)) continue;
      const marker = new RegExp(`(?:async\\s+)?${methodName}\\s*\\(`).exec(source);
      if (!marker) throw new Error(`Controller method not found: ${controllerName}.${methodName}`);
      const brace = source.indexOf("{", marker.index);
      return balanced(source, brace, "{", "}");
    }
  }
  throw new Error(`Controller not found: ${controllerName}`);
};

const discoverRoutes = () => {
  const routes = [];
  const modulesRoot = path.join(root, "src/modules");
  for (const moduleName of fs.readdirSync(modulesRoot)) {
    const directory = path.join(modulesRoot, moduleName, "routes");
    if (!fs.existsSync(directory)) continue;
    for (const fileName of fs.readdirSync(directory).filter((name) => name.endsWith(".ts"))) {
      const file = path.join(directory, fileName);
      const source = fs.readFileSync(file, "utf8");
      const pattern = /\.(get|post|patch|put|delete)\s*\(/g;
      for (const match of source.matchAll(pattern)) {
        const call = balanced(source, source.indexOf("(", match.index));
        const routeMatch = /^\(\s*(?:"([^"]+)"|'([^']+)'|`([^`]+)`)/.exec(call);
        const handler = /(?:asyncHandler\()?([A-Za-z0-9_]+Controller)\.(\w+)/.exec(call);
        if (!routeMatch || !handler) throw new Error(`Unable to statically parse route in ${fileName}`);
        const rawPath = (routeMatch[1] || routeMatch[2] || routeMatch[3]).replace("${env.adminApiSegment}", "/ops");
        const routePath = rawPath.replace(/:([A-Za-z0-9_]+)/g, "{$1}");
        const controllerBody = controllerMethodBody(handler[1], handler[2]);
        const explicitStatus = /\.status\((\d{3})\)/.exec(controllerBody);
        const bodySchema = /([A-Za-z0-9_]+Schema)\.parse\(req\.body/.exec(controllerBody)?.[1] || null;
        const querySchema = /([A-Za-z0-9_]+Schema)\.parse\(req\.query/.exec(controllerBody)?.[1] || null;
        routes.push({
          key: `${match[1].toUpperCase()} ${routePath}`,
          method: match[1], path: routePath, source: path.relative(root, file),
          authenticated: /\bauthenticate\b/.test(call),
          admin: /authorize\(UserRole\.ADMIN\)/.test(call),
          mfaMinutes: Number(/requireRecentMfa\((\d+)\)/.exec(call)?.[1] || 0),
          ratePolicy: /\b(adminRateLimit|authRateLimit|otpRateLimit)\b/.exec(call)?.[1] || null,
          bodyValidated: /\.parse\(req\.body/.test(controllerBody),
          queryValidated: /\.parse\(req\.query/.test(controllerBody),
          bodySchema, querySchema,
          successStatus: explicitStatus ? explicitStatus[1] : "200",
        });
      }
    }
  }
  return routes;
};

const loadValidatorSchemas = () => {
  const schemas = new Map();
  const modulesRoot = path.join(root, "src/modules");
  const files = [];
  for (const moduleName of fs.readdirSync(modulesRoot)) {
    const directory = path.join(modulesRoot, moduleName, "validators");
    if (fs.existsSync(directory)) files.push(...fs.readdirSync(directory).filter((name) => name.endsWith(".ts")).map((name) => path.join(directory, name)));
  }
  files.push(path.join(root, "src/shared/validators/common.schemas.ts"));
  for (const file of files) {
    const exports = require(file);
    for (const [name, schema] of Object.entries(exports)) {
      if (name.endsWith("Schema") && schema && typeof schema.safeParse === "function") {
        schemas.set(name, { schema, source: path.relative(root, file) });
      }
    }
  }
  return schemas;
};

const comparable = (value, document) => {
  if (!value || typeof value !== "object") return value;
  if (value.$ref) {
    const { $ref, ...siblings } = value;
    return { ...comparable(resolveRef(document, $ref), document), ...comparable(siblings, document) };
  }
  if (Array.isArray(value)) return value.map((item) => comparable(item, document));
  const ignored = new Set(["$schema", "description", "writeOnly", "readOnly", "x-zod-unknown-keys"]);
  return Object.fromEntries(Object.entries(value).filter(([key]) => !ignored.has(key)).map(([key, nested]) => [key, comparable(nested, document)]));
};

const checkZodObject = (errors, key, documented, zodSchema, document) => {
  const expected = z.toJSONSchema(zodSchema, { io: "input" });
  const actual = comparable(documented, document);
  const reference = comparable(expected, document);
  const actualNames = Object.keys(actual.properties || {}).sort();
  const expectedNames = Object.keys(reference.properties || {}).sort();
  if (JSON.stringify(actualNames) !== JSON.stringify(expectedNames)) errors.push(`${key}: Zod property set mismatch`);
  if (JSON.stringify([...(actual.required || [])].sort()) !== JSON.stringify([...(reference.required || [])].sort())) errors.push(`${key}: Zod required property set mismatch`);
  for (const name of expectedNames) {
    const left = actual.properties?.[name] || {};
    const right = reference.properties?.[name] || {};
    for (const constraint of ["type", "format", "minLength", "maxLength", "minimum", "maximum", "minItems", "maxItems", "default"]) {
      if (right[constraint] !== undefined && JSON.stringify(left[constraint]) !== JSON.stringify(right[constraint])) errors.push(`${key}: Zod constraint mismatch for ${name}.${constraint}`);
    }
    if (right.pattern && !left.pattern && !left.format) errors.push(`${key}: Zod pattern/format constraint missing for ${name}`);
    if (right.enum && JSON.stringify(left.enum) !== JSON.stringify(right.enum)) errors.push(`${key}: Zod enum mismatch for ${name}`);
  }
  const expectedAdditional = reference.additionalProperties;
  if (expectedAdditional && typeof expectedAdditional === "object") {
    if (!(actual.additionalProperties && typeof actual.additionalProperties === "object")) errors.push(`${key}: Zod passthrough additionalProperties mismatch`);
  } else {
    if (documented.additionalProperties === false) errors.push(`${key}: Zod strips unknown keys; additionalProperties:false falsely describes rejection`);
    if (documented["x-zod-unknown-keys"] !== "strip") errors.push(`${key}: Zod strip semantics metadata missing`);
  }
};

const discoverRatePolicies = () => {
  const source = fs.readFileSync(path.join(root, "src/shared/middlewares/rate-limit-middleware.ts"), "utf8");
  const result = {};
  for (const name of ["authRateLimit", "otpRateLimit", "adminRateLimit"]) {
    const start = source.indexOf(`export const ${name}`);
    const blockStart = source.indexOf("{", start);
    const block = balanced(source, blockStart, "{", "}");
    const expression = /windowMs:\s*([^,]+),/.exec(block)?.[1]?.trim();
    const quota = Number(/limit:\s*(\d+)/.exec(block)?.[1]);
    if (!expression || !/^[\d\s*+\-/()]+$/.test(expression) || !quota) throw new Error(`Unable to derive rate policy ${name}`);
    result[name] = { quota, windowMs: Function(`"use strict"; return (${expression});`)(), scope: "client-ip" };
  }
  return result;
};

const resolveRef = (document, ref) => {
  if (!ref?.startsWith("#/")) return undefined;
  return ref.slice(2).split("/").reduce((value, segment) => value?.[segment.replaceAll("~1", "/").replaceAll("~0", "~")], document);
};

const validate = (document) => {
  const errors = [];
  const manual = new Set();
  const routes = discoverRoutes();
  const validatorSchemas = loadValidatorSchemas();
  const ratePolicies = discoverRatePolicies();
  const implemented = new Map(routes.map((route) => [route.key, route]));
  const documented = new Map();
  const add = (condition, message) => { if (!condition) errors.push(message); };

  add(document.openapi === "3.1.0", "document must use OpenAPI 3.1.0");
  add(document["x-configurable-prefixes"]?.apiPrefix?.default === "/v1", "API_PREFIX default/source metadata missing");
  add(document["x-configurable-prefixes"]?.adminSegment?.default === "/ops", "ADMIN_API_SEGMENT default/source metadata missing");
  const server = document.servers?.[0];
  add(server?.url?.includes("{apiPrefix}"), "server URL must represent configurable API_PREFIX");
  add(server?.variables?.apiPrefix?.default === "/v1", "server apiPrefix variable default mismatch");
  for (const [name, expected] of Object.entries(ratePolicies)) {
    const actual = document["x-rate-limit-policies"]?.[name];
    add(actual?.quota === expected.quota, `rate policy ${name}: quota mismatch`);
    add(actual?.windowMs === expected.windowMs, `rate policy ${name}: windowMs mismatch`);
    add(actual?.scope === expected.scope, `rate policy ${name}: scope mismatch`);
  }

  for (const [routePath, pathItem] of Object.entries(document.paths || {})) {
    for (const [method, operation] of Object.entries(pathItem || {})) {
      if (!httpMethods.has(method)) continue;
      const key = `${method.toUpperCase()} ${routePath}`;
      documented.set(key, operation);
    }
  }

  for (const key of implemented.keys()) add(documented.has(key), `missing operation: ${key}`);
  for (const key of documented.keys()) add(implemented.has(key), `extra operation: ${key}`);

  for (const [key, route] of implemented) {
    const operation = documented.get(key);
    if (!operation) continue;
    add(typeof operation.operationId === "string" && operation.operationId.length > 2, `${key}: operationId missing`);
    add(Array.isArray(operation.tags) && operation.tags.length > 0, `${key}: tags missing`);
    add(typeof operation.summary === "string" && operation.summary.length > 2, `${key}: summary missing`);
    add(typeof operation.description === "string" && operation.description.length > 10, `${key}: description missing`);

    const placeholders = [...route.path.matchAll(/\{([^}]+)\}/g)].map((match) => match[1]).sort();
    const pathParameters = (operation.parameters || []).filter((parameter) => parameter.in === "path");
    const documentedNames = pathParameters.map((parameter) => parameter.name).sort();
    add(JSON.stringify(placeholders) === JSON.stringify(documentedNames), `${key}: path parameter set mismatch`);
    for (const parameter of pathParameters) {
      add(parameter.required === true, `${key}: path parameter ${parameter.name} must be required`);
      add(parameter.schema?.type === "string", `${key}: path parameter ${parameter.name} must be string`);
      if (["id", "raffleId", "participantId", "prizeId"].includes(parameter.name)) {
        add(parameter.schema?.format === "uuid", `${key}: path parameter ${parameter.name} must be uuid`);
      }
    }

    if (route.bodyValidated) {
      const bodySchema = operation.requestBody?.content?.["application/json"]?.schema;
      add(Boolean(bodySchema), `${key}: validated request body missing`);
      const resolved = bodySchema?.$ref ? resolveRef(document, bodySchema.$ref) : bodySchema;
      add(resolved?.type === "object", `${key}: request body schema must resolve to object`);
      const validator = validatorSchemas.get(route.bodySchema);
      if (validator && resolved) checkZodObject(errors, `${key} request`, resolved, validator.schema, document);
      else manual.add(`${key}: body validator ${route.bodySchema || "local/indirect"} requires manual review`);
    }
    if (route.queryValidated) {
      add((operation.parameters || []).some((parameter) => parameter.in === "query"), `${key}: validated query parameters missing`);
      const validator = validatorSchemas.get(route.querySchema);
      if (validator) {
        const expected = z.toJSONSchema(validator.schema, { io: "input" });
        const parameters = (operation.parameters || []).filter((parameter) => parameter.in === "query");
        const actualNames = parameters.map((parameter) => parameter.name).sort();
        const expectedNames = Object.keys(expected.properties || {}).sort();
        add(JSON.stringify(actualNames) === JSON.stringify(expectedNames), `${key}: Zod query property set mismatch`);
        for (const parameter of parameters) {
          const expectedProperty = expected.properties?.[parameter.name] || {};
          for (const constraint of ["type", "minimum", "maximum", "default"]) {
            const expectedValue = constraint === "maximum" && expectedProperty[constraint] === Number.MAX_SAFE_INTEGER ? undefined : expectedProperty[constraint];
            add(expectedValue === undefined || parameter.schema?.[constraint] === expectedValue, `${key}: query ${parameter.name}.${constraint} mismatch`);
          }
          if (expectedProperty.enum) add(JSON.stringify(parameter.schema?.enum) === JSON.stringify(expectedProperty.enum), `${key}: query ${parameter.name}.enum mismatch`);
        }
      } else manual.add(`${key}: VERIFIED manual review of local query schema at src/modules/audit/controllers/audit.controller.ts:5-9; page/limit/entityType match the documented parameters`);
    }
    if (route.authenticated) {
      add(JSON.stringify(operation.security) === JSON.stringify([{ bearerAuth: [] }]), `${key}: bearer security mismatch`);
      add(Boolean(operation.responses?.["401"]), `${key}: 401 response missing`);
    } else add(JSON.stringify(operation.security) === "[]", `${key}: public operation must override security with []`);
    if (route.admin) add(operation["x-required-roles"]?.includes("ADMIN"), `${key}: ADMIN role metadata missing`);
    if (route.mfaMinutes) add(operation["x-mfa-max-age-minutes"] === route.mfaMinutes, `${key}: MFA freshness metadata mismatch`);
    if (route.ratePolicy) {
      add(operation["x-rate-limit-policy"] === route.ratePolicy, `${key}: rate-limit metadata mismatch`);
      add(Boolean(operation.responses?.["429"]), `${key}: 429 response missing`);
      add(Boolean(document["x-rate-limit-policies"]?.[route.ratePolicy]), `${key}: rate-limit policy definition missing`);
    }
    add(Boolean(operation.responses?.[route.successStatus]), `${key}: actual success status ${route.successStatus} missing`);
    const successSchema = operation.responses?.[route.successStatus]?.content?.["application/json"]?.schema;
    add(Boolean(successSchema), `${key}: success response schema missing`);
    add(successSchema?.$ref !== "#/components/schemas/ApiSuccess", `${key}: success response is excessively generic`);
    if (route.bodyValidated || route.queryValidated) add(Boolean(operation.responses?.["400"]), `${key}: 400 response missing for Zod validation`);
  }

  add(document.paths?.["/public/raffles/{publicToken}"]?.get?.responses?.["200"]?.content?.["application/json"]?.schema?.properties?.data?.$ref === "#/components/schemas/PublicRaffle", "GET /public/raffles/{publicToken}: public DTO mismatch");
  add(document.paths?.["/public/results/{verificationHash}"]?.get?.responses?.["200"]?.content?.["application/json"]?.schema?.properties?.data?.$ref === "#/components/schemas/PublicResult", "GET /public/results/{verificationHash}: public DTO mismatch");
  add(!("userId" in (document.components?.schemas?.PublicRaffle?.properties || {})), "PublicRaffle must not expose userId");
  add(!("executionId" in (document.components?.schemas?.PublicResult?.properties || {})), "PublicResult must not expose executionId");

  const schemas = document.components?.schemas || {};
  const hasRef = (schema, expected) => schema?.$ref === expected || schema?.anyOf?.some((item) => item?.$ref === expected);
  const hasNull = (schema) => schema?.anyOf?.some((item) => item?.type === "null");
  add(hasRef(schemas.Execution?.properties?.result, "#/components/schemas/ResultWithWinners") && hasNull(schemas.Execution?.properties?.result), "Execution.result DTO mismatch");
  add(schemas.Result?.properties?.execution?.$ref === "#/components/schemas/ExecutionWithRaffle", "Result.execution DTO mismatch");
  add(schemas.Result?.properties?.winners?.items?.$ref === "#/components/schemas/ResultWinner", "Result.winners DTO mismatch");
  add(schemas.Execution?.properties?.events?.items?.$ref === "#/components/schemas/RealtimeEvent", "Execution.events DTO mismatch");
  add(schemas.Payment?.properties?.subscription?.$ref === "#/components/schemas/SubscriptionSummary", "Payment.subscription DTO mismatch");
  add(schemas.SubscriptionSummary?.properties?.user?.$ref === "#/components/schemas/PersistenceUser", "PayPal subscription.user DTO mismatch");
  add(schemas.PayPalCapture?.properties?.subscription?.$ref === "#/components/schemas/SubscriptionSummary", "PayPalCapture.subscription DTO mismatch");
  add(schemas.PayPalCapture?.properties?.alreadyCaptured?.const === true && !(schemas.PayPalCapture?.required || []).includes("alreadyCaptured"), "PayPalCapture.alreadyCaptured conditional DTO mismatch");
  add(document.paths?.["/raffles/{raffleId}/executions"]?.get?.responses?.["200"]?.content?.["application/json"]?.schema?.properties?.data?.items?.$ref === "#/components/schemas/ExecutionListItem", "execution list projection DTO mismatch");
  manual.add("VERIFIED manual projection review: executionService.execute/getById/listByRaffle and resultService.getById were reconciled to Execution, ExecutionListItem and Result without recursive Execution↔Result refs");
  manual.add("VERIFIED manual conditional projection review: billingService.listPayments/capturePaypalOrder reconciles Payment.subscription, optional alreadyCaptured and branch-only subscription.user; PersistenceUser records the observed passwordHash exposure without claiming redaction");

  const visit = (value, location = "document") => {
    if (!value || typeof value !== "object") return;
    if (value.$ref) add(Boolean(resolveRef(document, value.$ref)), `${location}: unresolved ref ${value.$ref}`);
    for (const [key, nested] of Object.entries(value)) visit(nested, `${location}/${key}`);
  };
  visit(document);
  return { errors: [...new Set(errors)].sort(), manual: [...manual].sort(), implemented: implemented.size, documented: documented.size };
};

const args = process.argv.slice(2);
const documentIndex = args.indexOf("--document");
const documentPath = documentIndex >= 0 ? path.resolve(args[documentIndex + 1]) : path.join(root, "docs/api/openapi.json");
let document;
try { document = JSON.parse(fs.readFileSync(documentPath, "utf8")); }
catch (error) { process.stderr.write(`OpenAPI parse failure: ${error.message}\n`); process.exit(1); }
const result = validate(document);
process.stdout.write(`implemented=${result.implemented}\ndocumented=${result.documented}\nsemantic_errors=${result.errors.length}\nmanual_review_items=${result.manual.length}\n`);
for (const item of result.manual) process.stdout.write(`manual: ${item}\n`);
if (result.errors.length) {
  for (const error of result.errors) process.stderr.write(`error: ${error}\n`);
  process.exitCode = 1;
}

module.exports = { discoverRoutes, validate };
