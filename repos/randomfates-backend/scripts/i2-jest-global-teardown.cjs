const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");
const { assertRunnerOwnership } = require("./i2-run-ownership.cjs");

module.exports = async () => {
  assertRunnerOwnership();
  const reportDirectory = process.env.I2_REPORT_DIR;
  if (!reportDirectory) throw new Error("I2 teardown: I2_REPORT_DIR is missing");
  fs.mkdirSync(reportDirectory, { recursive: true });
  const result = spawnSync(process.execPath, [path.join(__dirname, "i2-postgres-state.cjs"), "--cleanup"], {
    encoding: "utf8",
    env: process.env,
  });
  fs.writeFileSync(path.join(reportDirectory, "jest-postgres-cleanup.json"), result.stdout || "");
  if (result.stderr) fs.writeFileSync(path.join(reportDirectory, "jest-postgres-cleanup.stderr.txt"), result.stderr);
  if (result.status !== 0) throw new Error("I2 teardown: guarded PostgreSQL cleanup failed");
};
