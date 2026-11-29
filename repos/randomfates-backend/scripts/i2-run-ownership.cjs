const fs = require("fs");

const ownerFile = "/tmp/randomfates-i2-run.owner";

const assertRunnerOwnership = () => {
  if (process.env.I2_RUNNER_LOCK_HELD !== "true") throw new Error("I2 execution guard: tests must be launched through run-i2-protected.sh");
  if (!process.env.I2_RUN_ID || !process.env.I2_RUNNER_PID || !process.env.I2_REPORT_DIR) throw new Error("I2 execution guard: runner ownership metadata is incomplete");
  if (!fs.existsSync(ownerFile) || fs.lstatSync(ownerFile).isSymbolicLink()) throw new Error("I2 execution guard: runner owner file is missing or unsafe");
  const owner = Object.fromEntries(fs.readFileSync(ownerFile, "utf8").trim().split("\n").map((line) => line.split("=", 2)));
  if (owner.run_id !== process.env.I2_RUN_ID || owner.pid !== process.env.I2_RUNNER_PID || owner.report_dir !== process.env.I2_REPORT_DIR) throw new Error("I2 execution guard: runner owner does not match this process");
  const pid = Number(owner.pid);
  if (!Number.isSafeInteger(pid) || pid < 2) throw new Error("I2 execution guard: invalid runner pid");
  try { process.kill(pid, 0); } catch { throw new Error("I2 execution guard: owning runner is not alive"); }
};

module.exports = { assertRunnerOwnership, ownerFile };
