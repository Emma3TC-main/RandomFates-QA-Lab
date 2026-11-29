import { describe, expect, it } from "@jest/globals";
import {
  listUsersQuerySchema,
  updateProfileSchema,
  updateUserStatusSchema,
} from "../../../../src/modules/users/validators/user.schemas";
import {
  SubscriptionStatus,
  UserRole,
} from "../../../../src/shared/enums/domain.enums";
import { textOfLength } from "../../../fixtures/validator.fixtures";

describe("validadores Users", () => {
  it("I1-VAL-USR-001 [PA/P1] coerciona y limita query de usuarios", () => {
    expect(listUsersQuerySchema.parse({ search: "  synthetic  " })).toEqual({
      page: 1,
      limit: 20,
      search: "synthetic",
    });
    expect(listUsersQuerySchema.parse({ page: "2", limit: "100" })).toMatchObject({
      page: 2,
      limit: 100,
    });
    expect(listUsersQuerySchema.safeParse({ page: 0 }).success).toBe(false);
    expect(listUsersQuerySchema.safeParse({ limit: 101 }).success).toBe(false);
  });

  it("I1-VAL-USR-001 [PA/P1] restringe roles y estados a enums", () => {
    expect(updateUserStatusSchema.parse({})).toEqual({});
    expect(
      updateUserStatusSchema.parse({
        isActive: false,
        role: UserRole.PREMIUM,
        subscriptionStatus: SubscriptionStatus.ACTIVE,
      }),
    ).toEqual({
      isActive: false,
      role: UserRole.PREMIUM,
      subscriptionStatus: SubscriptionStatus.ACTIVE,
    });
    expect(updateUserStatusSchema.safeParse({ role: "ROOT" }).success).toBe(false);
    expect(updateUserStatusSchema.safeParse({ subscriptionStatus: "PENDING" }).success).toBe(false);
    expect(updateUserStatusSchema.safeParse({ isActive: "false" }).success).toBe(false);
  });

  it("I1-VAL-USR-001 [PA/P1] normaliza email y exige password actual", () => {
    expect(updateProfileSchema.parse({ email: " TEST@EXAMPLE.COM " })).toEqual({
      email: "test@example.com",
    });
    expect(updateProfileSchema.safeParse({ email: "bad" }).success).toBe(false);
    expect(updateProfileSchema.safeParse({ newPassword: textOfLength(8) }).success).toBe(false);
    expect(
      updateProfileSchema.safeParse({
        currentPassword: textOfLength(7),
        newPassword: textOfLength(8),
      }).success,
    ).toBe(false);
    expect(
      updateProfileSchema.safeParse({
        currentPassword: textOfLength(8),
        newPassword: textOfLength(8),
      }).success,
    ).toBe(true);
    expect(
      updateProfileSchema.safeParse({
        currentPassword: textOfLength(8),
        newPassword: textOfLength(72),
      }).success,
    ).toBe(true);
    expect(
      updateProfileSchema.safeParse({
        currentPassword: textOfLength(8),
        newPassword: textOfLength(73),
      }).success,
    ).toBe(false);
  });
});
