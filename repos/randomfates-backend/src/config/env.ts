import dotenv from "dotenv";

dotenv.config();

const numberFromEnv = (key: string, fallback: number): number => {
  const raw = process.env[key];
  if (!raw) return fallback;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const booleanFromEnv = (key: string, fallback: boolean): boolean => {
  const raw = process.env[key];
  if (!raw) return fallback;
  return ["true", "1", "yes", "y"].includes(raw.toLowerCase());
};

const cleanSegment = (value: string | undefined, fallback: string): string => {
  const raw = (value || fallback).trim();
  const normalized = raw.startsWith("/") ? raw : `/${raw}`;
  return normalized.replace(/\/+$/, "") || fallback;
};

export const env = {
  nodeEnv: process.env.NODE_ENV ?? "development",
  port: numberFromEnv("PORT", 3000),
  apiPrefix: process.env.API_PREFIX ?? "/v1",
  adminApiSegment: cleanSegment(process.env.ADMIN_API_SEGMENT, "/ops"),
  databaseUrl: process.env.DATABASE_URL ?? "",
  corsOrigin: process.env.CORS_ORIGIN ?? "http://localhost:5173",
  frontendBaseUrl: process.env.FRONTEND_BASE_URL ?? "http://localhost:5173",
  jwtSecret: process.env.JWT_SECRET ?? "dev-only-randomfates-secret-change-me",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? "15m",
  refreshTokenDays: numberFromEnv("REFRESH_TOKEN_DAYS", 7),
  bcryptSaltRounds: numberFromEnv("BCRYPT_SALT_ROUNDS", 10),
  otpExpiresMinutes: numberFromEnv("OTP_EXPIRES_MINUTES", 5),
  otpMaxAttempts: numberFromEnv("OTP_MAX_ATTEMPTS", 5),
  otpPepper: process.env.OTP_PEPPER ?? "dev-only-otp-pepper-change-me",
  resendApiKey: process.env.RESEND_API_KEY ?? "",
  mailFrom: process.env.MAIL_FROM ?? "onboarding@resend.dev",
  forceRealEmailInDev: booleanFromEnv("FORCE_REAL_EMAIL_IN_DEV", false),
  paypalMode: (process.env.PAYPAL_MODE ?? "sandbox").toLowerCase(),
  paypalClientId: process.env.PAYPAL_CLIENT_ID ?? "",
  paypalClientSecret: process.env.PAYPAL_CLIENT_SECRET ?? "",
  paypalCurrency: process.env.PAYPAL_CURRENCY ?? "USD",
  paypalEnableMock: booleanFromEnv("PAYPAL_ENABLE_MOCK", false),
};

export const isProduction = env.nodeEnv === "production";
if (isProduction && env.corsOrigin === "*") {
  throw new Error("CORS_ORIGIN='*' no está permitido en producción");
}

if (isProduction && env.adminApiSegment === "/admin") {
  throw new Error("ADMIN_API_SEGMENT='/admin' no está permitido en producción");
}
