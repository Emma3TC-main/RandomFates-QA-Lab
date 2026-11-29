const { Client } = require("pg");

const expected = { database: "randomfates_i3_test", user: "randomfates_i3" };
const tables = ["audit_logs", "auth_otp_challenges", "executions", "import_jobs", "participants", "payments", "plans", "prizes", "raffles", "realtime_events", "result_winners", "results", "sessions", "subscriptions", "usage_metrics", "users"];

(async () => {
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  try {
    const identityResult = await client.query("SELECT current_database() database_name, current_user user_name, inet_server_port() server_port, current_setting('transaction_isolation') isolation");
    const identity = identityResult.rows[0];
    if (identity.database_name !== expected.database || identity.user_name !== expected.user || Number(identity.server_port) !== 5432) throw new Error("I3 database identity mismatch");
    if (process.argv.includes("--cleanup")) await client.query(`TRUNCATE TABLE ${tables.join(", ")} RESTART IDENTITY CASCADE`);
    const counts = {};
    for (const table of tables) counts[table] = Number((await client.query(`SELECT COUNT(*)::int count FROM ${table}`)).rows[0].count);
    console.log(JSON.stringify({ identity, cleanup: process.argv.includes("--cleanup"), counts, residues: Object.values(counts).reduce((a, b) => a + b, 0) }, null, 2));
  } finally { await client.end(); }
})().catch((error) => { console.error(error.message); process.exit(1); });
