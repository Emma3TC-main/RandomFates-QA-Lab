import { randomBytes, randomUUID } from "crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, jest, test } from "@jest/globals";
import request from "supertest";
import app from "../../../src/app";
import { prisma } from "../../../src/infrastructure/prisma/prisma.client";
import { UserRole } from "../../../src/shared/enums/domain.enums";
import { hashOtp } from "../../../src/shared/utils/otp";
import { sha256 } from "../../../src/shared/utils/tokens";
import {
  accessTokenFor,
  assertI2DatabaseIdentity,
  cleanI2Database,
  createSyntheticUser,
  syntheticPassword,
} from "../helpers/database";

describe("I2-R2 functional branch remediation", () => {
  beforeAll(async () => {
    await assertI2DatabaseIdentity();
  });

  beforeEach(async () => {
    await cleanI2Database();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  const createRaffle = async (token: string, title: string) => {
    const response = await request(app)
      .post("/v1/raffles")
      .set("Authorization", `Bearer ${token}`)
      .send({ title, type: "RANDOM_PICKER" });
    expect(response.status).toBe(201);
    return response.body.data as { id: string };
  };

  const addParticipantAndPrize = async (token: string, raffleId: string) => {
    const participant = await request(app)
      .post(`/v1/raffles/${raffleId}/participants`)
      .set("Authorization", `Bearer ${token}`)
      .send({ fullName: "R2 Candidate", identifier: `r2-${randomUUID()}` });
    const prize = await request(app)
      .post(`/v1/raffles/${raffleId}/prizes`)
      .set("Authorization", `Bearer ${token}`)
      .send({ name: "R2 Prize", quantity: 1 });
    expect(participant.status).toBe(201);
    expect(prize.status).toBe(201);
    return { participant: participant.body.data, prize: prize.body.data };
  };

  test("I2-R2-RAF-003 enforces publish prerequisites and terminal raffle restrictions", async () => {
    const owner = await createSyntheticUser({ purpose: "r2-raffle-owner" });
    const other = await createSyntheticUser({ purpose: "r2-raffle-other" });
    const admin = await createSyntheticUser({ purpose: "r2-raffle-admin", role: UserRole.ADMIN });
    const ownerToken = accessTokenFor(owner.user);
    const raffle = await createRaffle(ownerToken, "R2 terminal raffle");

    expect((await request(app).post(`/v1/raffles/${raffle.id}/publish`).set("Authorization", `Bearer ${ownerToken}`)).status).toBe(409);
    await request(app).post(`/v1/raffles/${raffle.id}/participants`).set("Authorization", `Bearer ${ownerToken}`).send({ fullName: "Publish Candidate", identifier: "publish-candidate" });
    expect((await request(app).post(`/v1/raffles/${raffle.id}/publish`).set("Authorization", `Bearer ${ownerToken}`)).status).toBe(409);
    await request(app).post(`/v1/raffles/${raffle.id}/prizes`).set("Authorization", `Bearer ${ownerToken}`).send({ name: "Publish Prize" });
    expect((await request(app).post(`/v1/raffles/${raffle.id}/publish`).set("Authorization", `Bearer ${ownerToken}`)).status).toBe(200);

    expect((await request(app).get(`/v1/raffles/${raffle.id}`).set("Authorization", `Bearer ${accessTokenFor(other.user)}`)).status).toBe(403);
    expect((await request(app).get(`/v1/raffles/${raffle.id}`).set("Authorization", `Bearer ${accessTokenFor(admin.user)}`)).status).toBe(200);
    const adminList = await request(app).get("/v1/raffles?state=ACTIVE").set("Authorization", `Bearer ${accessTokenFor(admin.user)}`);
    expect(adminList.status).toBe(200);
    expect(adminList.body.data.map((item: { id: string }) => item.id)).toContain(raffle.id);

    const info = jest.spyOn(console, "info").mockImplementation(() => undefined);
    const execution = await request(app).post(`/v1/raffles/${raffle.id}/executions`).set("Authorization", `Bearer ${ownerToken}`).send({});
    info.mockRestore();
    expect(execution.status).toBe(201);
    expect((await request(app).patch(`/v1/raffles/${raffle.id}`).set("Authorization", `Bearer ${ownerToken}`).send({ title: "Terminal update" })).status).toBe(409);
    expect((await request(app).post(`/v1/raffles/${raffle.id}/cancel`).set("Authorization", `Bearer ${ownerToken}`)).status).toBe(409);
    expect((await request(app).delete(`/v1/raffles/${raffle.id}`).set("Authorization", `Bearer ${ownerToken}`)).status).toBe(409);
  });

  test("I2-R2-EXE-003 rejects missing, foreign and already-running executions", async () => {
    const owner = await createSyntheticUser({ purpose: "r2-execution-owner" });
    const other = await createSyntheticUser({ purpose: "r2-execution-other" });
    const admin = await createSyntheticUser({ purpose: "r2-execution-admin", role: UserRole.ADMIN });
    const ownerToken = accessTokenFor(owner.user);
    const missingId = randomUUID();
    expect((await request(app).post(`/v1/raffles/${missingId}/executions`).set("Authorization", `Bearer ${ownerToken}`).send({})).status).toBe(404);
    expect((await request(app).get(`/v1/raffles/${missingId}/executions`).set("Authorization", `Bearer ${ownerToken}`)).status).toBe(404);
    expect((await request(app).get(`/v1/executions/${randomUUID()}`).set("Authorization", `Bearer ${ownerToken}`)).status).toBe(404);

    const raffle = await createRaffle(ownerToken, "R2 active execution");
    await addParticipantAndPrize(ownerToken, raffle.id);
    const active = await prisma.execution.create({ data: { raffleId: raffle.id, status: "VALIDATING" } });
    expect((await request(app).post(`/v1/raffles/${raffle.id}/executions`).set("Authorization", `Bearer ${accessTokenFor(other.user)}`).send({})).status).toBe(403);
    expect((await request(app).post(`/v1/raffles/${raffle.id}/executions`).set("Authorization", `Bearer ${ownerToken}`).send({})).status).toBe(409);
    expect((await request(app).get(`/v1/executions/${active.id}`).set("Authorization", `Bearer ${accessTokenFor(admin.user)}`)).status).toBe(200);
  });

  test("I2-R2-RES-002 returns not found for absent private and public results", async () => {
    const user = await createSyntheticUser({ purpose: "r2-results-missing" });
    const token = accessTokenFor(user.user);
    const hash = "a".repeat(64);
    expect((await request(app).get(`/v1/results/${randomUUID()}`).set("Authorization", `Bearer ${token}`)).status).toBe(404);
    expect((await request(app).get(`/v1/public/results/${hash}`)).status).toBe(404);
    expect((await request(app).get(`/v1/public/results/${hash}/verify`)).status).toBe(404);
  });

  test("I2-R2-RESOURCES-001 enforces missing and cancelled participant/prize restrictions", async () => {
    const owner = await createSyntheticUser({ purpose: "r2-resource-owner" });
    const token = accessTokenFor(owner.user);
    const missingRaffle = randomUUID();
    expect((await request(app).get(`/v1/raffles/${missingRaffle}/participants`).set("Authorization", `Bearer ${token}`)).status).toBe(404);
    expect((await request(app).get(`/v1/raffles/${missingRaffle}/prizes`).set("Authorization", `Bearer ${token}`)).status).toBe(404);

    const raffle = await createRaffle(token, "R2 cancelled resources");
    expect((await request(app).delete(`/v1/raffles/${raffle.id}/participants/${randomUUID()}`).set("Authorization", `Bearer ${token}`)).status).toBe(404);
    expect((await request(app).delete(`/v1/raffles/${raffle.id}/prizes/${randomUUID()}`).set("Authorization", `Bearer ${token}`)).status).toBe(404);
    expect((await request(app).post(`/v1/raffles/${raffle.id}/cancel`).set("Authorization", `Bearer ${token}`)).status).toBe(200);
    expect((await request(app).post(`/v1/raffles/${raffle.id}/participants`).set("Authorization", `Bearer ${token}`).send({ fullName: "Blocked", identifier: "blocked" })).status).toBe(409);
    expect((await request(app).post(`/v1/raffles/${raffle.id}/prizes`).set("Authorization", `Bearer ${token}`).send({ name: "Blocked" })).status).toBe(409);
  });

  test("I2-R2-ENT-001 enforces Free raffle, participant, source and execution limits", async () => {
    const user = await createSyntheticUser({ purpose: "r2-free-limits" });
    const token = accessTokenFor(user.user);
    const raffles: Array<{ id: string }> = [];
    for (let index = 1; index <= 3; index += 1) raffles.push(await createRaffle(token, `R2 Free raffle ${index}`));
    expect((await request(app).post("/v1/raffles").set("Authorization", `Bearer ${token}`).send({ title: "R2 fourth raffle" })).status).toBe(403);

    await prisma.participant.createMany({
      data: Array.from({ length: 25 }, (_, index) => ({ raffleId: raffles[0].id, fullName: `Limit ${index}`, identifier: `LIMIT-${index}` })),
    });
    expect((await request(app).post(`/v1/raffles/${raffles[0].id}/participants`).set("Authorization", `Bearer ${token}`).send({ fullName: "Over limit", identifier: "LIMIT-OVER" })).status).toBe(403);
    expect((await request(app).post(`/v1/raffles/${raffles[0].id}/participants`).set("Authorization", `Bearer ${token}`).send({ fullName: "API source", identifier: "API-SOURCE", source: "API" })).status).toBe(403);

    const now = new Date();
    const periodStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
    const periodEnd = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1));
    await prisma.usageMetric.create({ data: { userId: user.user.id, metricType: "FREE_EXECUTIONS", metricValue: 5, periodStart, periodEnd } });
    expect((await request(app).post(`/v1/raffles/${raffles[0].id}/executions`).set("Authorization", `Bearer ${token}`).send({})).status).toBe(403);
  });

  test("I2-R2-BILL-005 enforces missing, duplicate and idempotent billing paths", async () => {
    const first = await createSyntheticUser({ purpose: "r2-billing-first" });
    const second = await createSyntheticUser({ purpose: "r2-billing-second" });
    const admin = await createSyntheticUser({ purpose: "r2-billing-admin", role: UserRole.ADMIN });
    const firstToken = accessTokenFor(first.user);
    const secondToken = accessTokenFor(second.user);
    const plans = await request(app).get("/v1/billing/plans");
    const premium = plans.body.data.find((plan: { name: string }) => plan.name === "Premium Mensual");
    expect((await request(app).post("/v1/billing/subscribe").set("Authorization", `Bearer ${firstToken}`).send({ planId: randomUUID() })).status).toBe(404);

    await prisma.subscription.create({ data: { userId: first.user.id, planId: premium.id, startsAt: new Date(), endsAt: new Date(Date.now() + 86_400_000), isActive: true } });
    expect((await request(app).post("/v1/billing/subscribe").set("Authorization", `Bearer ${firstToken}`).send({ planId: premium.id })).status).toBe(409);
    expect((await request(app).post("/v1/billing/paypal/create-order").set("Authorization", `Bearer ${firstToken}`).send({ planId: premium.id })).status).toBe(409);
    expect((await request(app).post("/v1/billing/paypal/capture-order").set("Authorization", `Bearer ${secondToken}`).send({ orderId: "MOCK-NOT-FOUND" })).status).toBe(404);
    expect((await request(app).post("/v1/billing/subscription/cancel").set("Authorization", `Bearer ${secondToken}`)).status).toBe(404);
    expect((await request(app).post("/v1/billing/payments/mock-approve").set("Authorization", `Bearer ${accessTokenFor(admin.user, { recentMfa: true })}`).send({ subscriptionId: randomUUID(), transactionReference: `R2-${randomUUID()}` })).status).toBe(404);

    const order = await request(app).post("/v1/billing/paypal/create-order").set("Authorization", `Bearer ${secondToken}`).send({ planId: premium.id });
    const captured = await request(app).post("/v1/billing/paypal/capture-order").set("Authorization", `Bearer ${secondToken}`).send({ orderId: order.body.data.orderId });
    const repeated = await request(app).post("/v1/billing/paypal/capture-order").set("Authorization", `Bearer ${secondToken}`).send({ orderId: order.body.data.orderId });
    expect(captured.status).toBe(200);
    expect(repeated.status).toBe(200);
    expect(repeated.body.data.alreadyCaptured).toBe(true);
  });

  test("I2-R2-AUTH-008 rejects invalid account, OTP and refresh lifecycle states", async () => {
    const active = await createSyntheticUser({ purpose: "r2-auth-active" });
    const inactive = await createSyntheticUser({ purpose: "r2-auth-inactive", isActive: false });
    const deleted = await createSyntheticUser({ purpose: "r2-auth-deleted" });
    await prisma.user.update({ where: { id: deleted.user.id }, data: { deletedAt: new Date() } });
    expect((await request(app).post("/v1/auth/login").send({ email: `missing-${randomUUID()}@example.test`, password: syntheticPassword() })).status).toBe(401);
    expect((await request(app).post("/v1/auth/login").send({ email: active.user.email, password: syntheticPassword() })).status).toBe(401);
    expect((await request(app).post("/v1/auth/login").send({ email: inactive.user.email, password: inactive.password })).status).toBe(401);
    expect((await request(app).post("/v1/auth/login").send({ email: deleted.user.email, password: deleted.password })).status).toBe(401);
    expect((await request(app).post("/v1/auth/otp/verify").send({ challengeToken: randomBytes(32).toString("hex"), otp: "123456" })).status).toBe(401);

    const challengeToken = randomBytes(32).toString("hex");
    await prisma.authOtpChallenge.create({ data: { userId: active.user.id, challengeToken, otpHash: hashOtp("654321", challengeToken), expiresAt: new Date(Date.now() + 60_000) } });
    expect((await request(app).post("/v1/auth/otp/verify").send({ challengeToken, otp: "111111" })).status).toBe(401);
    expect((await prisma.authOtpChallenge.findUnique({ where: { challengeToken } }))?.attempts).toBe(1);
    await prisma.authOtpChallenge.update({ where: { challengeToken }, data: { consumedAt: new Date() } });
    expect((await request(app).post("/v1/auth/otp/resend").send({ challengeToken })).status).toBe(400);

    const inactiveChallenge = randomBytes(32).toString("hex");
    await prisma.authOtpChallenge.create({ data: { userId: inactive.user.id, challengeToken: inactiveChallenge, otpHash: hashOtp("123456", inactiveChallenge), expiresAt: new Date(Date.now() + 60_000) } });
    expect((await request(app).post("/v1/auth/otp/verify").send({ challengeToken: inactiveChallenge, otp: "123456" })).status).toBe(401);
    expect((await request(app).post("/v1/auth/otp/resend").send({ challengeToken: inactiveChallenge })).status).toBe(401);

    const refreshToken = randomBytes(32).toString("base64url");
    await prisma.session.create({ data: { userId: deleted.user.id, refreshTokenHash: sha256(refreshToken), expiresAt: new Date(Date.now() + 60_000) } });
    expect((await request(app).post("/v1/auth/refresh").send({ refreshToken })).status).toBe(401);
  });

  test("I2-R2-USER-002 covers searches, absent users and no-op profile updates", async () => {
    const admin = await createSyntheticUser({ purpose: "r2-user-admin", role: UserRole.ADMIN });
    const target = await createSyntheticUser({ purpose: "r2-user-target" });
    const adminToken = accessTokenFor(admin.user, { recentMfa: true });
    const list = await request(app).get(`/v1/users?search=${encodeURIComponent(target.user.email.slice(0, 12))}`).set("Authorization", `Bearer ${adminToken}`);
    expect(list.status).toBe(200);
    expect(list.body.data.map((item: { id: string }) => item.id)).toContain(target.user.id);
    expect((await request(app).get(`/v1/users/${randomUUID()}`).set("Authorization", `Bearer ${adminToken}`)).status).toBe(404);
    expect((await request(app).patch(`/v1/users/${randomUUID()}/status`).set("Authorization", `Bearer ${adminToken}`).send({ isActive: false })).status).toBe(404);
    const noChange = await request(app).patch("/v1/users/me").set("Authorization", `Bearer ${accessTokenFor(target.user)}`).send({ email: target.user.email });
    expect(noChange.status).toBe(200);
    expect(noChange.body.data.email).toBe(target.user.email);
    await prisma.user.update({ where: { id: target.user.id }, data: { deletedAt: new Date() } });
    expect((await request(app).patch("/v1/users/me").set("Authorization", `Bearer ${accessTokenFor(target.user)}`).send({ email: `new-${target.user.email}` })).status).toBe(404);
  });
});
