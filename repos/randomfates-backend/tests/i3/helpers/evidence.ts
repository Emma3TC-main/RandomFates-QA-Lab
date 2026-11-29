import { createHash } from "crypto";
import fs from "fs";
import path from "path";

const reportRoot = (): string => {
  const value = process.env.I3_REPORT_DIR;
  if (!value) throw new Error("I3_REPORT_DIR is required");
  return value;
};

const sensitiveKey = /authorization|cookie|password|secret|token|otp|jwt/i;
const sanitize = (value: unknown, key = ""): unknown => {
  if (sensitiveKey.test(key) && typeof value === "string") {
    return `<redacted:sha256:${createHash("sha256").update(value).digest("hex")}>`;
  }
  if (Array.isArray(value)) return value.map((item) => sanitize(item));
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([childKey, child]) => [childKey, sanitize(child, childKey)]));
  }
  return value;
};

export const responseEvidence = (response: { status: number; body: unknown }) => ({
  status: response.status,
  body: sanitize(response.body),
});

export const timeline = (caseId: string, phase: string, details: Record<string, unknown> = {}): void => {
  const directory = path.join(reportRoot(), "timelines");
  fs.mkdirSync(directory, { recursive: true });
  fs.appendFileSync(path.join(directory, `${caseId}.ndjson`), `${JSON.stringify({
    caseId,
    phase,
    monotonicNs: process.hrtime.bigint().toString(),
    wallClock: new Date().toISOString(),
    details: sanitize(details),
  })}\n`, { mode: 0o600 });
};

export const writeCaseEvidence = (caseId: string, evidence: Record<string, unknown>): void => {
  const directory = path.join(reportRoot(), "cases");
  fs.mkdirSync(directory, { recursive: true });
  fs.writeFileSync(path.join(directory, `${caseId}.json`), `${JSON.stringify(sanitize({ caseId, ...evidence }), null, 2)}\n`, { mode: 0o600 });
};

export const digestValue = (value: string | null | undefined): string | null =>
  value ? createHash("sha256").update(value).digest("hex") : null;
