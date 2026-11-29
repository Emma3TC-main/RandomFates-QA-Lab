import {
  SubscriptionStatus,
  UserRole,
} from "../../../src/shared/enums/domain.enums";

export const I1B_FIXED_NOW = new Date("2030-01-15T12:00:00.000Z");

export const I1B_TEST_SECRET =
  "i1-b-public-test-secret-never-use-in-production";
export const I1B_ALTERNATIVE_TEST_SECRET =
  "i1-b-alternative-public-test-secret-never-use-in-production";

export const env = Object.freeze({
  jwtSecret: I1B_TEST_SECRET,
  jwtExpiresIn: "15m",
});

export const I1B_ACCESS_TOKEN_CLAIMS = Object.freeze({
  sub: "10000000-0000-4000-8000-000000000001",
  email: "qa-i1b-user@example.test",
  role: UserRole.ADMIN,
  subscriptionStatus: SubscriptionStatus.ACTIVE,
  mfaVerifiedAt: "2030-01-15T11:55:00.000Z",
});

export const I1B_AUTH_USER = Object.freeze({
  id: I1B_ACCESS_TOKEN_CLAIMS.sub,
  email: I1B_ACCESS_TOKEN_CLAIMS.email,
  role: I1B_ACCESS_TOKEN_CLAIMS.role,
  subscriptionStatus: I1B_ACCESS_TOKEN_CLAIMS.subscriptionStatus,
  mfaVerifiedAt: I1B_ACCESS_TOKEN_CLAIMS.mfaVerifiedAt,
});
