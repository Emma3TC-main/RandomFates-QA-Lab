const os = require("os");

for (const key of ["DATABASE_URL", "JWT_SECRET", "OTP_PEPPER"]) {
  if (!process.env[key]) {
    throw new Error(`I2 environment isolation: ${key} is missing`);
  }
}

process.env.DOTENV_CONFIG_QUIET = "true";
process.chdir(os.tmpdir());

