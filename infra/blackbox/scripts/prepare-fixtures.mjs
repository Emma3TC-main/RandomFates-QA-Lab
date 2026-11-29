import fs from "node:fs";
import path from "node:path";

const required = [
  "BLACKBOX_API_PORT",
  "BLACKBOX_USER_A_EMAIL",
  "BLACKBOX_USER_A_PASSWORD",
  "BLACKBOX_USER_B_EMAIL",
  "BLACKBOX_USER_B_PASSWORD",
  "BLACKBOX_ADMIN_EMAIL",
  "BLACKBOX_ADMIN_PASSWORD",
  "BLACKBOX_MISSING_RAFFLE_ID",
  "BLACKBOX_RUNTIME_DIR",
];
for (const key of required) {
  if (!process.env[key]) throw new Error(`Falta variable requerida: ${key}`);
}

const baseUrl = `http://127.0.0.1:${process.env.BLACKBOX_API_PORT}/v1`;
const runtimeDir = process.env.BLACKBOX_RUNTIME_DIR;

async function api(method, endpoint, token, body, expectedStatus) {
  const response = await fetch(`${baseUrl}${endpoint}`, {
    method,
    headers: {
      "content-type": "application/json",
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  const payload = await response.json().catch(() => null);
  if (response.status !== expectedStatus || !payload?.success) {
    throw new Error(`${method} ${endpoint} falló con HTTP ${response.status}`);
  }
  return payload.data;
}

async function register(email, password) {
  return api("POST", "/auth/register", null, { email, password }, 201);
}

const accountA = await register(
  process.env.BLACKBOX_USER_A_EMAIL,
  process.env.BLACKBOX_USER_A_PASSWORD,
);
const accountB = await register(
  process.env.BLACKBOX_USER_B_EMAIL,
  process.env.BLACKBOX_USER_B_PASSWORD,
);
const accountAdmin = await register(
  process.env.BLACKBOX_ADMIN_EMAIL,
  process.env.BLACKBOX_ADMIN_PASSWORD,
);

const tokenA = accountA.tokens.accessToken;
const tokenB = accountB.tokens.accessToken;

const raffleA = await api("POST", "/raffles", tokenA, {
  title: "BB Own Raffle A",
  description: "Fixture sintético blackbox para propiedad y listados",
  type: "RANDOM_PICKER",
  configuration: { winnersCount: 1, allowDuplicates: false },
  isPublic: false,
}, 201);
const participantA = await api("POST", `/raffles/${raffleA.id}/participants`, tokenA, {
  fullName: "Synthetic Alpha Participant",
  identifier: "BB-A-NONSEARCH-001",
  email: "bb.participant.a@example.test",
  source: "MANUAL",
}, 201);
const prizeA = await api("POST", `/raffles/${raffleA.id}/prizes`, tokenA, {
  name: "Synthetic Prize A",
  description: "Premio mínimo para el fixture propio",
  quantity: 1,
}, 201);

const raffleB = await api("POST", "/raffles", tokenB, {
  title: "BB Foreign Private Raffle B",
  description: "Fixture sintético blackbox para propiedad y resultado privado",
  type: "RANDOM_PICKER",
  configuration: { winnersCount: 1, allowDuplicates: false },
  isPublic: false,
}, 201);
const participantB = await api("POST", `/raffles/${raffleB.id}/participants`, tokenB, {
  fullName: "Synthetic Beta Participant",
  identifier: "BB-B-001",
  email: "bb.participant.b@example.test",
  source: "MANUAL",
}, 201);
const prizeB = await api("POST", `/raffles/${raffleB.id}/prizes`, tokenB, {
  name: "Synthetic Prize B",
  description: "Premio mínimo para ejecución ajena",
  quantity: 1,
}, 201);
await api("POST", `/raffles/${raffleB.id}/publish`, tokenB, {}, 200);
await api("PATCH", `/raffles/${raffleB.id}`, tokenB, { isPublic: false }, 200);
const executionB = await api("POST", `/raffles/${raffleB.id}/executions`, tokenB, {}, 201);

if (!executionB?.id || !executionB?.result?.verificationHash) {
  throw new Error("La ejecución no devolvió identificador y hash verificable");
}

fs.mkdirSync(runtimeDir, { recursive: true, mode: 0o700 });
const manifest = {
  generatedAt: new Date().toISOString(),
  baseUrl,
  accounts: {
    userA: { id: accountA.user.id, email: accountA.user.email, expectedRole: "USER" },
    userB: { id: accountB.user.id, email: accountB.user.email, expectedRole: "USER" },
    admin: { id: accountAdmin.user.id, email: accountAdmin.user.email, expectedRole: "ADMIN" },
  },
  fixtures: {
    ownRaffle: { id: raffleA.id, ownerId: accountA.user.id, state: "DRAFT", isPublic: false },
    ownParticipant: { id: participantA.id, raffleId: raffleA.id },
    ownPrize: { id: prizeA.id, raffleId: raffleA.id, quantity: prizeA.quantity },
    foreignRaffle: { id: raffleB.id, ownerId: accountB.user.id, state: "FINISHED", isPublic: false },
    foreignParticipant: { id: participantB.id, raffleId: raffleB.id },
    foreignPrize: { id: prizeB.id, raffleId: raffleB.id, quantity: prizeB.quantity },
    foreignExecution: { id: executionB.id, raffleId: raffleB.id, status: executionB.status },
    privateResult: {
      id: executionB.result.id,
      executionId: executionB.id,
      verificationHash: executionB.result.verificationHash,
    },
    missingRaffleId: process.env.BLACKBOX_MISSING_RAFFLE_ID,
  },
};

const pendingPath = path.join(runtimeDir, "fixture-manifest.pending.json");
fs.writeFileSync(pendingPath, `${JSON.stringify(manifest, null, 2)}\n`, { mode: 0o600 });

const brunoVars = [
  `baseUrl=${baseUrl}`,
  "bbRunCase=false",
  "bbTokenUser=",
  "bbTokenAdmin=",
  `bbUserId=${accountA.user.id}`,
  `bbOwnRaffleId=${raffleA.id}`,
  `bbForeignRaffleId=${raffleB.id}`,
  `bbForeignExecutionId=${executionB.id}`,
  `bbPrivateResultHash=${executionB.result.verificationHash}`,
  `bbMissingRaffleId=${process.env.BLACKBOX_MISSING_RAFFLE_ID}`,
  "",
].join("\n");
fs.writeFileSync(path.join(runtimeDir, "bruno-vars.local.env"), brunoVars, { mode: 0o600 });
console.log("Fixtures API creados; manifiesto privado pendiente de validación SQL.");

