import bcrypt from "bcrypt";
import { randomBytes, randomUUID } from "crypto";
import { prisma } from "../../../src/infrastructure/prisma/prisma.client";
import { jwtService } from "../../../src/infrastructure/security/jwt.service";
import { SubscriptionStatus, UserRole, type SubscriptionStatusValue, type UserRoleValue } from "../../../src/shared/enums/domain.enums";

export const assertI3DatabaseIdentity = async (): Promise<void> => {
  const rows = await prisma.$queryRaw<Array<{ database_name: string; user_name: string; server_port: number; isolation: string }>>`
    SELECT current_database() AS database_name, current_user AS user_name,
           inet_server_port() AS server_port, current_setting('transaction_isolation') AS isolation`;
  const identity = rows[0];
  if (identity?.database_name !== "randomfates_i3_test" || identity?.user_name !== "randomfates_i3" || identity?.server_port !== 5432) {
    throw new Error("I3 database runtime identity mismatch");
  }
};

export const tableCounts = async (): Promise<Record<string, number>> => {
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
      (SELECT COUNT(*) FROM users) AS users`);
  return Object.fromEntries(Object.entries(rows[0] ?? {}).map(([key, count]) => [key, Number(count)]));
};

export const cleanI3Database = async (): Promise<void> => {
  await assertI3DatabaseIdentity();
  await prisma.$transaction([
    prisma.authOtpChallenge.deleteMany(), prisma.auditLog.deleteMany(), prisma.realtimeEvent.deleteMany(),
    prisma.resultWinner.deleteMany(), prisma.result.deleteMany(), prisma.execution.deleteMany(),
    prisma.importJob.deleteMany(), prisma.participant.deleteMany(), prisma.prize.deleteMany(),
    prisma.raffle.deleteMany(), prisma.payment.deleteMany(), prisma.subscription.deleteMany(),
    prisma.usageMetric.deleteMany(), prisma.session.deleteMany(), prisma.plan.deleteMany(), prisma.user.deleteMany(),
  ]);
  if (Object.values(await tableCounts()).some((count) => count !== 0)) throw new Error("I3 cleanup left fixture residue");
};

export const createSyntheticUser = async (options: {
  purpose: string;
  role?: UserRoleValue;
  subscriptionStatus?: SubscriptionStatusValue;
} ) => {
  const password = `I3!${randomBytes(18).toString("base64url")}a9`;
  const user = await prisma.user.create({ data: {
    email: `i3.${options.purpose}.${randomUUID()}@example.test`,
    passwordHash: await bcrypt.hash(password, 4),
    role: options.role ?? UserRole.USER,
    subscriptionStatus: options.subscriptionStatus ?? SubscriptionStatus.EXPIRED,
    isActive: true,
  } });
  return { user, password };
};

export const accessTokenFor = (user: { id: string; email: string; role: UserRoleValue; subscriptionStatus: SubscriptionStatusValue }): string =>
  jwtService.signAccessToken({ sub: user.id, email: user.email, role: user.role, subscriptionStatus: user.subscriptionStatus });
