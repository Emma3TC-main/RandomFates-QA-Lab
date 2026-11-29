import { randomUUID } from "crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, test } from "@jest/globals";
import request from "supertest";
import app from "../../../src/app";
import { prisma } from "../../../src/infrastructure/prisma/prisma.client";
import { SubscriptionStatus, UserRole } from "../../../src/shared/enums/domain.enums";
import {
  accessTokenFor,
  assertI2DatabaseIdentity,
  cleanI2Database,
  createSyntheticUser,
} from "../helpers/database";

describe("I2 remediation: subscriptions, payments, plans and audit filters", () => {
  beforeAll(async () => {
    await assertI2DatabaseIdentity();
  });

  beforeEach(async () => {
    await cleanI2Database();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  test("I2-BILL-003 activates a pending subscription through authorized mock approval", async () => {
    const customer = await createSyntheticUser({ purpose: "subscription-customer" });
    const admin = await createSyntheticUser({ purpose: "subscription-admin", role: UserRole.ADMIN });
    const customerToken = accessTokenFor(customer.user);
    const adminToken = accessTokenFor(admin.user, { recentMfa: true });
    const plans = await request(app).get("/v1/billing/plans");
    expect(plans.status).toBe(200);
    const premium = plans.body.data.find((plan: { name: string }) => plan.name === "Premium Mensual");
    expect(premium).toBeDefined();

    const subscribed = await request(app)
      .post("/v1/billing/subscribe")
      .set("Authorization", `Bearer ${customerToken}`)
      .send({ planId: premium.id, months: 2 });
    expect(subscribed.status).toBe(201);
    expect(subscribed.body.data.isActive).toBe(false);
    const pendingLookup = await request(app).get("/v1/billing/subscription").set("Authorization", `Bearer ${customerToken}`);
    expect(pendingLookup.status).toBe(200);
    expect(pendingLookup.body.data).toBeNull();

    const approved = await request(app)
      .post("/v1/billing/payments/mock-approve")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ subscriptionId: subscribed.body.data.id, transactionReference: `I2-${randomUUID()}`, gatewayResponse: { synthetic: true } });
    expect(approved.status).toBe(200);
    expect(approved.body.data.status).toBe("SUCCESS");
    const active = await request(app).get("/v1/billing/subscription").set("Authorization", `Bearer ${customerToken}`);
    const payments = await request(app).get("/v1/billing/payments").set("Authorization", `Bearer ${customerToken}`);
    expect(active.status).toBe(200);
    expect(active.body.data.id).toBe(subscribed.body.data.id);
    expect(payments.status).toBe(200);
    expect(payments.body.data).toHaveLength(1);
    const persisted = await prisma.user.findUniqueOrThrow({ where: { id: customer.user.id } });
    expect(persisted.role).toBe(UserRole.PREMIUM);
    expect(persisted.subscriptionStatus).toBe(SubscriptionStatus.ACTIVE);
  });

  test("I2-BILL-004 enforces plan administration, free-plan and cross-account payment permissions", async () => {
    const first = await createSyntheticUser({ purpose: "billing-first" });
    const second = await createSyntheticUser({ purpose: "billing-second" });
    const admin = await createSyntheticUser({ purpose: "billing-admin", role: UserRole.ADMIN });
    const firstToken = accessTokenFor(first.user);
    const secondToken = accessTokenFor(second.user);
    const plans = await request(app).get("/v1/billing/plans");
    expect(plans.status).toBe(200);
    const free = plans.body.data.find((plan: { name: string }) => plan.name === "Free");
    const premium = plans.body.data.find((plan: { name: string }) => plan.name === "Premium Mensual");
    expect(free).toBeDefined();
    expect(premium).toBeDefined();

    const ordinaryCreatePlan = await request(app)
      .post("/v1/billing/plans")
      .set("Authorization", `Bearer ${firstToken}`)
      .send({ name: "Forbidden Plan", price: 1, features: {} });
    expect(ordinaryCreatePlan.status).toBe(403);
    const adminWithoutMfa = await request(app)
      .post("/v1/billing/plans")
      .set("Authorization", `Bearer ${accessTokenFor(admin.user)}`)
      .send({ name: "No MFA Plan", price: 1, features: {} });
    expect(adminWithoutMfa.status).toBe(403);
    const createdPlan = await request(app)
      .post("/v1/billing/plans")
      .set("Authorization", `Bearer ${accessTokenFor(admin.user, { recentMfa: true })}`)
      .send({ name: "I2 Authorized Plan", price: 2, features: { synthetic: true } });
    expect(createdPlan.status).toBe(201);
    expect(createdPlan.body.data).toMatchObject({ name: "I2 Authorized Plan" });
    expect((await request(app).post("/v1/billing/paypal/create-order").set("Authorization", `Bearer ${firstToken}`).send({ planId: free.id })).status).toBe(403);

    const order = await request(app).post("/v1/billing/paypal/create-order").set("Authorization", `Bearer ${firstToken}`).send({ planId: premium.id });
    expect(order.status).toBe(201);
    const crossCapture = await request(app).post("/v1/billing/paypal/capture-order").set("Authorization", `Bearer ${secondToken}`).send({ orderId: order.body.data.orderId });
    expect(crossCapture.status).toBe(403);
    expect((await prisma.payment.findUnique({ where: { id: order.body.data.payment.id } }))?.status).toBe("PENDING");
  });

  test("I2-ADM-003 filters audit logs and rejects wrong role, stale MFA and invalid pagination", async () => {
    const admin = await createSyntheticUser({ purpose: "audit-admin", role: UserRole.ADMIN });
    const ordinary = await createSyntheticUser({ purpose: "audit-ordinary" });
    await prisma.auditLog.createMany({ data: [
      { userId: admin.user.id, entityType: "Raffle", entityId: admin.user.id, action: "I2_RAFFLE" },
      { userId: admin.user.id, entityType: "Payment", entityId: ordinary.user.id, action: "I2_PAYMENT" },
    ] });
    const recent = accessTokenFor(admin.user, { recentMfa: true });
    const stale = accessTokenFor(admin.user, { mfaVerifiedAt: new Date(Date.now() - 16 * 60_000).toISOString() });
    const ordinaryToken = accessTokenFor(ordinary.user, { recentMfa: true });

    expect((await request(app).get("/v1/ops/audit-logs").set("Authorization", `Bearer ${ordinaryToken}`)).status).toBe(403);
    expect((await request(app).get("/v1/ops/audit-logs").set("Authorization", `Bearer ${stale}`)).status).toBe(403);
    expect((await request(app).get("/v1/ops/audit-logs?page=0").set("Authorization", `Bearer ${recent}`)).status).toBe(400);
    const filtered = await request(app).get("/v1/ops/audit-logs?entityType=Raffle&page=1&limit=1").set("Authorization", `Bearer ${recent}`);
    expect(filtered.status).toBe(200);
    expect(filtered.body.data).toHaveLength(1);
    expect(filtered.body.data[0].entityType).toBe("Raffle");
    expect(filtered.body.meta.pagination).toMatchObject({ page: 1, limit: 1, total: 1, pages: 1 });
  });
});
