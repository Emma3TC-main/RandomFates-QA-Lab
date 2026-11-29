import bcrypt from "bcrypt";
import { randomBytes, randomUUID } from "crypto";
import fs from "fs";
import path from "path";
import { prisma } from "../../../src/infrastructure/prisma/prisma.client";
import { jwtService } from "../../../src/infrastructure/security/jwt.service";
import {
  SubscriptionStatus,
  UserRole,
  type SubscriptionStatusValue,
  type UserRoleValue,
} from "../../../src/shared/enums/domain.enums";

export const assertI2DatabaseIdentity = async (): Promise<void> => {
  const rows = await prisma.$queryRaw<
    Array<{ database_name: string; user_name: string; server_port: number }>
  >`SELECT current_database() AS database_name, current_user AS user_name, inet_server_port() AS server_port`;
  const identity = rows[0];

  if (
    identity?.database_name !== "randomfates_i2_test" ||
    identity?.user_name !== "randomfates_i2" ||
    identity?.server_port !== 5432
  ) {
    throw new Error("I2 database runtime identity mismatch");
  }
};

const fixtureCounts = async (): Promise<Record<string, number>> => {
  const rows = await prisma.$queryRawUnsafe<Array<Record<string, bigint>>>(`
    SELECT
      (SELECT COUNT(*) FROM audit_logs) AS audit_logs,
      (SELECT COUNT(*) FROM auth_otp_challenges) AS auth_otp_challenges,
      (SELECT COUNT(*) FROM executions) AS executions,
      (SELECT COUNT(*) FROM import_jobs) AS import_jobs,
      (SELECT COUNT(*) FROM participants) AS participants,
      (SELECT COUNT(*) FROM payments) AS payments,
      (SELECT COUNT(*) FROM plans) AS plans,
      (SELECT COUNT(*) FROM prizes) AS prizes,
      (SELECT COUNT(*) FROM raffles) AS raffles,
      (SELECT COUNT(*) FROM realtime_events) AS realtime_events,
      (SELECT COUNT(*) FROM result_winners) AS result_winners,
      (SELECT COUNT(*) FROM results) AS results,
      (SELECT COUNT(*) FROM sessions) AS sessions,
      (SELECT COUNT(*) FROM subscriptions) AS subscriptions,
      (SELECT COUNT(*) FROM usage_metrics) AS usage_metrics,
      (SELECT COUNT(*) FROM users) AS users
  `);
  return Object.fromEntries(Object.entries(rows[0] ?? {}).map(([table, count]) => [table, Number(count)]));
};

let cleanupSequence = 0;
const recordCleanupEvidence = (before: Record<string, number>, after: Record<string, number>): void => {
  const reportDirectory = process.env.I2_REPORT_DIR;
  if (!reportDirectory) return;
  fs.mkdirSync(reportDirectory, { recursive: true });
  cleanupSequence += 1;
  fs.appendFileSync(
    path.join(reportDirectory, "fixture-cleanup-observations.ndjson"),
    `${JSON.stringify({ sequence: cleanupSequence, before, after })}\n`,
    { mode: 0o600 },
  );
};

export const cleanI2Database = async (): Promise<void> => {
  await assertI2DatabaseIdentity();
  const before = await fixtureCounts();
  await prisma.$transaction([
    prisma.authOtpChallenge.deleteMany(),
    prisma.auditLog.deleteMany(),
    prisma.realtimeEvent.deleteMany(),
    prisma.resultWinner.deleteMany(),
    prisma.result.deleteMany(),
    prisma.execution.deleteMany(),
    prisma.importJob.deleteMany(),
    prisma.participant.deleteMany(),
    prisma.prize.deleteMany(),
    prisma.raffle.deleteMany(),
    prisma.payment.deleteMany(),
    prisma.subscription.deleteMany(),
    prisma.usageMetric.deleteMany(),
    prisma.session.deleteMany(),
    prisma.plan.deleteMany(),
    prisma.user.deleteMany(),
  ]);
  const after = await fixtureCounts();
  if (Object.values(after).some((count) => count !== 0)) {
    throw new Error("I2 database cleanup left fixture residue");
  }
  recordCleanupEvidence(before, after);
};

export const syntheticPassword = (): string =>
  `I2!${randomBytes(18).toString("base64url")}a9`;

export const syntheticEmail = (purpose: string): string =>
  `i2.${purpose}.${randomUUID()}@example.test`;

export const createSyntheticUser = async (options?: {
  purpose?: string;
  role?: UserRoleValue;
  subscriptionStatus?: SubscriptionStatusValue;
  isActive?: boolean;
}) => {
  const password = syntheticPassword();
  const user = await prisma.user.create({
    data: {
      email: syntheticEmail(options?.purpose ?? "user"),
      passwordHash: await bcrypt.hash(password, 4),
      role: options?.role ?? UserRole.USER,
      subscriptionStatus:
        options?.subscriptionStatus ?? SubscriptionStatus.EXPIRED,
      isActive: options?.isActive ?? true,
    },
  });

  return { user, password };
};

export const accessTokenFor = (
  user: {
    id: string;
    email: string;
    role: UserRoleValue;
    subscriptionStatus: SubscriptionStatusValue;
  },
  options?: { recentMfa?: boolean; mfaVerifiedAt?: string },
): string =>
  jwtService.signAccessToken({
    sub: user.id,
    email: user.email,
    role: user.role,
    subscriptionStatus: user.subscriptionStatus,
    ...(options?.mfaVerifiedAt
      ? { mfaVerifiedAt: options.mfaVerifiedAt }
      : options?.recentMfa
        ? { mfaVerifiedAt: new Date().toISOString() }
        : {}),
  });

