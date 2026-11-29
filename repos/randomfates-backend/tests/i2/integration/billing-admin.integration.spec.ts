import { afterAll, beforeAll, beforeEach, describe, expect, test } from "@jest/globals";
import request from "supertest";
import app from "../../../src/app";
import { prisma } from "../../../src/infrastructure/prisma/prisma.client";
import {
  SubscriptionStatus,
  UserRole,
} from "../../../src/shared/enums/domain.enums";
import {
  accessTokenFor,
  assertI2DatabaseIdentity,
  cleanI2Database,
  createSyntheticUser,
} from "../helpers/database";

describe("I2 integration: billing mock, entitlements and administrative RBAC", () => {
  beforeAll(async () => {
    await assertI2DatabaseIdentity();
  });

  beforeEach(async () => {
    await cleanI2Database();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  test("I2-BILL-001 creates default plans idempotently", async () => {
    const first = await request(app).get("/v1/billing/plans");
    const second = await request(app).get("/v1/billing/plans");

    expect(first.status).toBe(200);
    expect(first.body.data).toHaveLength(4);
    expect(second.status).toBe(200);
    expect(await prisma.plan.count()).toBe(4);
  });

  test("I2-BILL-002 completes PayPal mock activation and cancellation", async () => {
    const fixture = await createSyntheticUser({ purpose: "billing" });
    const token = accessTokenFor(fixture.user);
    const plans = await request(app).get("/v1/billing/plans");
    expect(plans.status).toBe(200);
    const premium = plans.body.data.find(
      (plan: { name: string }) => plan.name === "Premium Mensual",
    );
    expect(premium).toBeDefined();

    const order = await request(app)
      .post("/v1/billing/paypal/create-order")
      .set("Authorization", `Bearer ${token}`)
      .send({ planId: premium.id });
    expect(order.status).toBe(201);
    expect(order.body.data.orderId).toMatch(/^MOCK-/);

    const capture = await request(app)
      .post("/v1/billing/paypal/capture-order")
      .set("Authorization", `Bearer ${token}`)
      .send({ orderId: order.body.data.orderId });
    expect(capture.status).toBe(200);

    const premiumUser = await prisma.user.findUnique({
      where: { id: fixture.user.id },
    });
    expect(premiumUser?.role).toBe(UserRole.PREMIUM);
    expect(premiumUser?.subscriptionStatus).toBe(SubscriptionStatus.ACTIVE);
    expect(await prisma.auditLog.count()).toBeGreaterThanOrEqual(1);

    const cancel = await request(app)
      .post("/v1/billing/subscription/cancel")
      .set("Authorization", `Bearer ${token}`);
    expect(cancel.status).toBe(200);

    const cancelledUser = await prisma.user.findUnique({
      where: { id: fixture.user.id },
    });
    expect(cancelledUser?.role).toBe(UserRole.USER);
    expect(cancelledUser?.subscriptionStatus).toBe(
      SubscriptionStatus.CANCELLED,
    );
  });

  test("I2-ADM-001 requires ADMIN role and recent MFA", async () => {
    const ordinary = await createSyntheticUser({ purpose: "ordinary-admin-denied" });
    const admin = await createSyntheticUser({
      purpose: "admin",
      role: UserRole.ADMIN,
    });
    const ordinaryToken = accessTokenFor(ordinary.user);
    const adminWithoutMfa = accessTokenFor(admin.user);
    const adminWithMfa = accessTokenFor(admin.user, { recentMfa: true });

    const unauthenticated = await request(app).get("/v1/ops/kpis");
    const wrongRole = await request(app)
      .get("/v1/ops/kpis")
      .set("Authorization", `Bearer ${ordinaryToken}`);
    const noMfa = await request(app)
      .get("/v1/ops/kpis")
      .set("Authorization", `Bearer ${adminWithoutMfa}`);
    const allowed = await request(app)
      .get("/v1/ops/kpis")
      .set("Authorization", `Bearer ${adminWithMfa}`);

    expect(unauthenticated.status).toBe(401);
    expect(wrongRole.status).toBe(403);
    expect(noMfa.status).toBe(403);
    expect(allowed.status).toBe(200);
    expect(allowed.body.data.users).toBeGreaterThanOrEqual(2);
  });

  test("I2-ADM-002 lists users and updates status with the real /ops contract", async () => {
    const admin = await createSyntheticUser({
      purpose: "admin-update",
      role: UserRole.ADMIN,
    });
    const target = await createSyntheticUser({ purpose: "admin-target" });
    const adminToken = accessTokenFor(admin.user, { recentMfa: true });

    const listed = await request(app)
      .get("/v1/users")
      .set("Authorization", `Bearer ${adminToken}`);
    const updated = await request(app)
      .patch(`/v1/users/${target.user.id}/status`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ isActive: false });

    expect(listed.status).toBe(200);
    expect(updated.status).toBe(200);
    expect(updated.body.data.isActive).toBe(false);
  });

  test("I2-PC-SEC-005 characterizes access token after account deactivation", async () => {
    const admin = await createSyntheticUser({
      purpose: "admin-deactivate",
      role: UserRole.ADMIN,
    });
    const target = await createSyntheticUser({ purpose: "deactivated-token" });
    const adminToken = accessTokenFor(admin.user, { recentMfa: true });
    const targetToken = accessTokenFor(target.user);

    await request(app)
      .patch(`/v1/users/${target.user.id}/status`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ isActive: false });
    const me = await request(app)
      .get("/v1/auth/me")
      .set("Authorization", `Bearer ${targetToken}`);

    expect(me.status).toBe(200);
    expect(me.body.data.isActive).toBe(false);
  });

  test("I2-PC-BILL-005 characterizes expired PREMIUM role entitlements", async () => {
    const fixture = await createSyntheticUser({
      purpose: "expired-premium",
      role: UserRole.PREMIUM,
      subscriptionStatus: SubscriptionStatus.EXPIRED,
    });
    const token = accessTokenFor(fixture.user);

    const account = await request(app)
      .get("/v1/billing/account")
      .set("Authorization", `Bearer ${token}`);

    expect(account.status).toBe(200);
    expect(account.body.data.entitlements.tier).toBe("PREMIUM");
    expect(account.body.data.subscription).toBeNull();
  });
});

