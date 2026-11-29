import { afterAll, beforeAll, beforeEach, describe, expect, jest, test } from "@jest/globals";
import request from "supertest";
import app from "../../../src/app";
import { prisma } from "../../../src/infrastructure/prisma/prisma.client";
import { UserRole } from "../../../src/shared/enums/domain.enums";
import {
  accessTokenFor,
  assertI2DatabaseIdentity,
  cleanI2Database,
  createSyntheticUser,
} from "../helpers/database";

describe("I2 remediation: resource lifecycle, history and result access", () => {
  beforeAll(async () => {
    await assertI2DatabaseIdentity();
  });

  beforeEach(async () => {
    await cleanI2Database();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  const actors = async (purpose: string) => {
    const owner = await createSyntheticUser({ purpose: `${purpose}-owner` });
    const other = await createSyntheticUser({ purpose: `${purpose}-other` });
    return { owner, other, ownerToken: accessTokenFor(owner.user), otherToken: accessTokenFor(other.user) };
  };

  const createRaffle = async (token: string, title: string, isPublic = false) => {
    const response = await request(app).post("/v1/raffles").set("Authorization", `Bearer ${token}`).send({ title, type: "RANDOM_PICKER", isPublic });
    expect(response.status).toBe(201);
    return response.body.data as { id: string };
  };

  test("I2-RAF-002 lists, modifies, cancels and soft-deletes with ownership controls", async () => {
    const { ownerToken, otherToken } = await actors("raffle-lifecycle");
    const raffle = await createRaffle(ownerToken, "I2 raffle lifecycle");
    const list = await request(app).get("/v1/raffles?state=DRAFT&page=1&limit=1").set("Authorization", `Bearer ${ownerToken}`);
    expect(list.status).toBe(200);
    expect(list.body.data.map((item: { id: string }) => item.id)).toContain(raffle.id);
    expect(list.body.meta.pagination.total).toBe(1);

    const forbidden = await request(app).patch(`/v1/raffles/${raffle.id}`).set("Authorization", `Bearer ${otherToken}`).send({ title: "Forbidden update" });
    expect(forbidden.status).toBe(403);
    const updated = await request(app).patch(`/v1/raffles/${raffle.id}`).set("Authorization", `Bearer ${ownerToken}`).send({ title: "I2 raffle updated", isPublic: true });
    expect(updated.status).toBe(200);
    expect(updated.body.data.publicToken).toEqual(expect.any(String));

    const cancelled = await request(app).post(`/v1/raffles/${raffle.id}/cancel`).set("Authorization", `Bearer ${ownerToken}`);
    expect(cancelled.status).toBe(200);
    expect(cancelled.body.data.state).toBe("CANCELLED");
    const removed = await request(app).delete(`/v1/raffles/${raffle.id}`).set("Authorization", `Bearer ${ownerToken}`);
    expect(removed.status).toBe(200);
    expect((await prisma.raffle.findUnique({ where: { id: raffle.id } }))?.deletedAt).not.toBeNull();
  });

  test("I2-PAR-002 filters and deletes participants while enforcing ownership and active-execution locks", async () => {
    const { ownerToken, otherToken } = await actors("participants");
    const raffle = await createRaffle(ownerToken, "I2 participant lifecycle");
    const first = await request(app).post(`/v1/raffles/${raffle.id}/participants`).set("Authorization", `Bearer ${ownerToken}`).send({ fullName: "Alpha Synthetic", identifier: "alpha" });
    const second = await request(app).post(`/v1/raffles/${raffle.id}/participants`).set("Authorization", `Bearer ${ownerToken}`).send({ fullName: "Beta Synthetic", identifier: "beta" });
    expect(first.status).toBe(201);
    expect(second.status).toBe(201);

    const searched = await request(app).get(`/v1/raffles/${raffle.id}/participants?search=alpha&limit=1`).set("Authorization", `Bearer ${ownerToken}`);
    expect(searched.status).toBe(200);
    expect(searched.body.data).toHaveLength(1);
    expect(searched.body.data[0].identifier).toBe("ALPHA");
    expect((await request(app).get(`/v1/raffles/${raffle.id}/participants`).set("Authorization", `Bearer ${otherToken}`)).status).toBe(403);
    expect((await request(app).delete(`/v1/raffles/${raffle.id}/participants/${first.body.data.id}`).set("Authorization", `Bearer ${otherToken}`)).status).toBe(403);
    expect((await request(app).delete(`/v1/raffles/${raffle.id}/participants/${first.body.data.id}`).set("Authorization", `Bearer ${ownerToken}`)).status).toBe(200);

    const active = await prisma.execution.create({ data: { raffleId: raffle.id, status: "PENDING" } });
    const locked = await request(app).delete(`/v1/raffles/${raffle.id}/participants/${second.body.data.id}`).set("Authorization", `Bearer ${ownerToken}`);
    expect(locked.status).toBe(409);
    expect((await prisma.participant.findUnique({ where: { id: second.body.data.id } }))?.deletedAt).toBeNull();
    await prisma.execution.delete({ where: { id: active.id } });

    const premium = await createSyntheticUser({ purpose: "participants-premium", role: UserRole.PREMIUM });
    const premiumToken = accessTokenFor(premium.user);
    const premiumRaffle = await createRaffle(premiumToken, "I2 premium bulk participants");
    const bulk = await request(app)
      .post(`/v1/raffles/${premiumRaffle.id}/participants/bulk`)
      .set("Authorization", `Bearer ${premiumToken}`)
      .send({ filename: "i2-synthetic.csv", source: "CSV", participants: [
        { fullName: "CSV One", identifier: "csv-1" },
        { fullName: "CSV Two", identifier: "csv-2" },
      ] });
    expect(bulk.status).toBe(201);
    expect(bulk.body.data).toMatchObject({ status: "COMPLETED", totalRecords: 2, processedRecords: 2 });
    expect(await prisma.importJob.count({ where: { raffleId: premiumRaffle.id } })).toBe(1);
    expect(await prisma.participant.count({ where: { raffleId: premiumRaffle.id } })).toBe(2);

    const duplicatePayload = await request(app)
      .post(`/v1/raffles/${premiumRaffle.id}/participants/bulk`)
      .set("Authorization", `Bearer ${premiumToken}`)
      .send({ source: "CSV", participants: [
        { fullName: "Duplicate A", identifier: "same" },
        { fullName: "Duplicate B", identifier: "same" },
      ] });
    expect(duplicatePayload.status).toBe(400);
    const existingIdentifier = await request(app)
      .post(`/v1/raffles/${premiumRaffle.id}/participants/bulk`)
      .set("Authorization", `Bearer ${premiumToken}`)
      .send({ source: "CSV", participants: [{ fullName: "Existing", identifier: "csv-1" }] });
    expect(existingIdentifier.status).toBe(409);
  });

  test("I2-PRI-001 lists and removes prizes with ownership and persistence assertions", async () => {
    const { ownerToken, otherToken } = await actors("prizes");
    const raffle = await createRaffle(ownerToken, "I2 prize lifecycle");
    const created = await request(app).post(`/v1/raffles/${raffle.id}/prizes`).set("Authorization", `Bearer ${ownerToken}`).send({ name: "I2 Prize", description: "Synthetic", quantity: 2 });
    expect(created.status).toBe(201);
    const listed = await request(app).get(`/v1/raffles/${raffle.id}/prizes?page=1&limit=1`).set("Authorization", `Bearer ${ownerToken}`);
    expect(listed.status).toBe(200);
    expect(listed.body.data[0]).toMatchObject({ id: created.body.data.id, quantity: 2 });
    expect((await request(app).delete(`/v1/raffles/${raffle.id}/prizes/${created.body.data.id}`).set("Authorization", `Bearer ${otherToken}`)).status).toBe(403);
    const removed = await request(app).delete(`/v1/raffles/${raffle.id}/prizes/${created.body.data.id}`).set("Authorization", `Bearer ${ownerToken}`);
    expect(removed.status).toBe(200);
    expect(await prisma.prize.findUnique({ where: { id: created.body.data.id } })).toBeNull();
  });

  test("I2-EXE-002 enforces preconditions and protects execution history", async () => {
    const { ownerToken, otherToken } = await actors("execution-history");
    const raffle = await createRaffle(ownerToken, "I2 execution history");
    const noParticipants = await request(app).post(`/v1/raffles/${raffle.id}/executions`).set("Authorization", `Bearer ${ownerToken}`).send({});
    expect(noParticipants.status).toBe(409);
    expect((await request(app).post(`/v1/raffles/${raffle.id}/participants`).set("Authorization", `Bearer ${ownerToken}`).send({ fullName: "History Candidate", identifier: "history" })).status).toBe(201);
    const noPrize = await request(app).post(`/v1/raffles/${raffle.id}/executions`).set("Authorization", `Bearer ${ownerToken}`).send({});
    expect(noPrize.status).toBe(409);
    expect((await request(app).post(`/v1/raffles/${raffle.id}/prizes`).set("Authorization", `Bearer ${ownerToken}`).send({ name: "History Prize" })).status).toBe(201);

    const info = jest.spyOn(console, "info").mockImplementation(() => undefined);
    const executed = await request(app).post(`/v1/raffles/${raffle.id}/executions`).set("Authorization", `Bearer ${ownerToken}`).send({});
    info.mockRestore();
    expect(executed.status).toBe(201);
    const executionId = executed.body.data.id as string;
    const history = await request(app).get(`/v1/raffles/${raffle.id}/executions`).set("Authorization", `Bearer ${ownerToken}`);
    expect(history.status).toBe(200);
    expect(history.body.data).toHaveLength(1);
    expect((await request(app).get(`/v1/raffles/${raffle.id}/executions`).set("Authorization", `Bearer ${otherToken}`)).status).toBe(403);
    expect((await request(app).get(`/v1/executions/${executionId}`).set("Authorization", `Bearer ${ownerToken}`)).status).toBe(200);
    expect((await request(app).get(`/v1/executions/${executionId}`).set("Authorization", `Bearer ${otherToken}`)).status).toBe(403);
  });

  test("I2-RES-001 separates private result detail while preserving public verify characterization", async () => {
    const { ownerToken, otherToken } = await actors("private-result");
    const raffle = await createRaffle(ownerToken, "I2 private result", false);
    expect((await request(app).post(`/v1/raffles/${raffle.id}/participants`).set("Authorization", `Bearer ${ownerToken}`).send({ fullName: "Private Winner", identifier: "private" })).status).toBe(201);
    expect((await request(app).post(`/v1/raffles/${raffle.id}/prizes`).set("Authorization", `Bearer ${ownerToken}`).send({ name: "Private Prize" })).status).toBe(201);
    const info = jest.spyOn(console, "info").mockImplementation(() => undefined);
    const executed = await request(app).post(`/v1/raffles/${raffle.id}/executions`).set("Authorization", `Bearer ${ownerToken}`).send({});
    info.mockRestore();
    expect(executed.status).toBe(201);
    const result = executed.body.data.result as { id: string; verificationHash: string };
    expect((await request(app).get(`/v1/results/${result.id}`).set("Authorization", `Bearer ${ownerToken}`)).status).toBe(200);
    expect((await request(app).get(`/v1/results/${result.id}`).set("Authorization", `Bearer ${otherToken}`)).status).toBe(403);
    expect((await request(app).get(`/v1/public/results/${result.verificationHash}`)).status).toBe(404);
    const verification = await request(app).get(`/v1/public/results/${result.verificationHash}/verify`);
    expect(verification.status).toBe(200);
    expect(verification.body.data.valid).toBe(true);
  });
});
