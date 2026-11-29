const { Client } = require("pg");
const { runGuard } = require("./i2-db-guard.cjs");

const DOMAIN_TABLES = [
  "audit_logs", "auth_otp_challenges", "executions", "import_jobs",
  "participants", "payments", "plans", "prizes", "raffles",
  "realtime_events", "result_winners", "results", "sessions",
  "subscriptions", "usage_metrics", "users",
];
const CLEANUP_ORDER = [
  "auth_otp_challenges", "audit_logs", "realtime_events", "result_winners",
  "results", "executions", "import_jobs", "participants", "prizes",
  "raffles", "payments", "subscriptions", "usage_metrics", "sessions",
  "plans", "users",
];
const quoteIdentifier = (value) => `"${value.replaceAll('"', '""')}"`;

const inspectState = async (client) => {
  const identity = (await client.query(
    "SELECT current_database() AS database_name, current_user AS user_name, current_setting('server_version') AS server_version",
  )).rows[0];
  const presentTables = new Set((await client.query(
    "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' ORDER BY table_name",
  )).rows.map((row) => row.table_name));
  const counts = {};
  for (const table of DOMAIN_TABLES) {
    counts[table] = presentTables.has(table)
      ? Number((await client.query(`SELECT COUNT(*)::int AS count FROM ${quoteIdentifier(table)}`)).rows[0].count)
      : null;
  }
  const migrations = presentTables.has("_prisma_migrations")
    ? (await client.query(
        'SELECT migration_name, finished_at IS NOT NULL AND rolled_back_at IS NULL AS applied FROM "_prisma_migrations" ORDER BY started_at',
      )).rows
    : [];
  return {
    identity,
    expectedDomainTables: DOMAIN_TABLES.length,
    presentDomainTables: DOMAIN_TABLES.filter((table) => presentTables.has(table)).length,
    technicalMigrationTablePresent: presentTables.has("_prisma_migrations"),
    migrations,
    counts,
  };
};

const main = async () => {
  await runGuard();
  const cleanup = process.argv.includes("--cleanup");
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  try {
    const before = await inspectState(client);
    let after = before;
    if (cleanup && before.presentDomainTables > 0) {
      await client.query("BEGIN");
      try {
        for (const table of CLEANUP_ORDER) {
          if (before.counts[table] !== null) await client.query(`DELETE FROM ${quoteIdentifier(table)}`);
        }
        await client.query("COMMIT");
      } catch (error) {
        await client.query("ROLLBACK");
        throw error;
      }
      after = await inspectState(client);
      const residue = Object.entries(after.counts).filter(([, count]) => count !== null && count !== 0);
      if (residue.length) throw new Error("I2 cleanup left domain-table residue");
    }
    process.stdout.write(`${JSON.stringify({ cleanupRequested: cleanup, before, after }, null, 2)}\n`);
  } finally {
    await client.end();
  }
};

main().catch((error) => {
  process.stderr.write(`${error instanceof Error ? error.message : "I2 PostgreSQL state failed"}\n`);
  process.exitCode = 1;
});
