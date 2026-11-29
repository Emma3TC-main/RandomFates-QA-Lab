const { runGuard } = require("./i2-db-guard.cjs");
const { assertRunnerOwnership } = require("./i2-run-ownership.cjs");

module.exports = async () => {
  assertRunnerOwnership();
  await runGuard();
};
