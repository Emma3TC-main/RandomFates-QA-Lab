const { execFileSync } = require("child_process");
const { Client } = require("pg");
const { URL } = require("url");

const EXPECTED = Object.freeze({
  protocol: "postgresql:", hostname: "127.0.0.1", hostPort: "55432",
  databasePort: 5432, username: "randomfates_i2", database: "randomfates_i2_test",
  project: "randomfates-i2", service: "postgres-i2",
  container: "randomfates-i2-postgres", volume: "randomfates_i2_pgdata",
  image: "postgres:16-alpine",
});

const fail = (message) => { throw new Error(`I2 guard: ${message}`); };

const dockerJson = (kind, name) => {
  try {
    return JSON.parse(execFileSync("docker", [kind, "inspect", name], {
      encoding: "utf8", stdio: ["ignore", "pipe", "pipe"],
    }))[0];
  } catch { fail(`${kind} ${name} is unavailable`); }
};

const parseTarget = () => {
  if (!process.env.DATABASE_URL) fail("DATABASE_URL is missing");
  if (process.env.DIRECT_URL !== process.env.DATABASE_URL) fail("DIRECT_URL must exactly match DATABASE_URL");
  if (process.env.NODE_ENV !== "test") fail("NODE_ENV must be test");
  let target;
  try { target = new URL(process.env.DATABASE_URL); } catch { fail("DATABASE_URL is not a valid URL"); }
  if (target.search || target.hash) fail("URL options and fragments are forbidden");
  if (!target.password) fail("database password is missing");
  const actual = {
    protocol: target.protocol, hostname: target.hostname, hostPort: target.port,
    username: decodeURIComponent(target.username),
    database: decodeURIComponent(target.pathname.replace(/^\//, "")),
  };
  for (const key of ["protocol", "hostname", "hostPort", "username", "database"]) {
    if (actual[key] !== EXPECTED[key]) fail(`unexpected ${key}`);
  }
  return target;
};

const assertDockerOwnership = () => {
  const container = dockerJson("container", EXPECTED.container);
  const volume = dockerJson("volume", EXPECTED.volume);
  const labels = container.Config?.Labels || {};
  const volumeLabels = volume.Labels || {};
  const binding = container.NetworkSettings?.Ports?.["5432/tcp"]?.[0];
  const mount = container.Mounts?.find((candidate) => candidate.Destination === "/var/lib/postgresql/data");
  if (container.Name !== `/${EXPECTED.container}`) fail("unexpected container name");
  if (labels["com.docker.compose.project"] !== EXPECTED.project) fail("unexpected Compose project");
  if (labels["com.docker.compose.service"] !== EXPECTED.service) fail("unexpected Compose service");
  if (labels["randomfates.qa.scope"] !== "i2") fail("unexpected container scope");
  if (labels["randomfates.qa.disposable"] !== "true") fail("container is not marked disposable");
  if (container.Config?.Image !== EXPECTED.image) fail("unexpected container image");
  if (!container.State?.Running || container.State?.Health?.Status !== "healthy") fail("container is not running and healthy");
  if (binding?.HostIp !== EXPECTED.hostname || binding?.HostPort !== EXPECTED.hostPort) fail("unexpected PostgreSQL port binding");
  if (mount?.Type !== "volume" || mount?.Name !== EXPECTED.volume) fail("unexpected PostgreSQL data mount");
  if (volume.Name !== EXPECTED.volume || volume.Driver !== "local") fail("unexpected volume identity");
  if (volumeLabels["com.docker.compose.project"] !== EXPECTED.project) fail("unexpected volume project");
  if (volumeLabels["com.docker.compose.volume"] !== EXPECTED.volume) fail("unexpected Compose volume identity");
  if (volumeLabels["randomfates.qa.scope"] !== "i2") fail("unexpected volume scope");
  if (volumeLabels["randomfates.qa.disposable"] !== "true") fail("volume is not marked disposable");
  return { containerId: container.Id, imageId: container.Image, volumeMountpoint: volume.Mountpoint };
};

const assertPostgresIdentity = async () => {
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  try {
    await client.connect();
    const result = await client.query("SELECT current_database() AS database_name, current_user AS user_name, inet_server_port() AS server_port, current_setting('server_version') AS server_version");
    const identity = result.rows[0];
    if (identity?.database_name !== EXPECTED.database) fail("effective database mismatch");
    if (identity?.user_name !== EXPECTED.username) fail("effective database user mismatch");
    if (Number(identity?.server_port) !== EXPECTED.databasePort) fail("effective server port mismatch");
    if (!String(identity?.server_version || "").startsWith("16.")) fail("PostgreSQL major version mismatch");
    return identity;
  } finally { await client.end().catch(() => undefined); }
};

const runGuard = async () => {
  parseTarget();
  const docker = assertDockerOwnership();
  const postgres = await assertPostgresIdentity();
  return { docker, postgres };
};

module.exports = { EXPECTED, parseTarget, assertDockerOwnership, assertPostgresIdentity, runGuard };

if (require.main === module) {
  runGuard().then(({ docker, postgres }) => {
    process.stdout.write("I2 target configuration: PASS\n");
    process.stdout.write(`I2 Docker ownership: PASS; container_id=${docker.containerId.slice(0, 12)}; image_id=${docker.imageId}\n`);
    process.stdout.write(`I2 PostgreSQL identity: PASS; database=${postgres.database_name}; user=${postgres.user_name}; port=${postgres.server_port}; version=${postgres.server_version}\n`);
  }).catch((error) => {
    process.stderr.write(`${error instanceof Error ? error.message : "I2 guard failed"}\n`);
    process.exitCode = 1;
  });
}

