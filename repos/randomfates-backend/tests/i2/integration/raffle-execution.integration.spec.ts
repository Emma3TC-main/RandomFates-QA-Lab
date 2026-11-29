import { afterAll, beforeAll, beforeEach, describe, expect, jest, test } from "@jest/globals";
import request from "supertest";
import app from "../../../src/app";
import { prisma } from "../../../src/infrastructure/prisma/prisma.client";
import {
  accessTokenFor,
  assertI2DatabaseIdentity,
  cleanI2Database,
  createSyntheticUser,
} from "../helpers/database";

describe("I2 integration: raffle ownership, persistence and result integrity", () => {
  let ownerToken: string;
  let otherToken: string;

  beforeAll(async () => {
    await assertI2DatabaseIdentity();
  });

  beforeEach(async () => {
    await cleanI2Database();
    const owner = await createSyntheticUser({ purpose: "raffle-owner" });
    const other = await createSyntheticUser({ purpose: "raffle-other" });
    ownerToken = accessTokenFor(owner.user);
    otherToken = accessTokenFor(other.user);
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  test("I2-RAF-001 enforces validation, ownership and publish preconditions", async () => {
    const invalid = await request(app)
      .post("/v1/raffles")
      .set("Authorization", `Bearer ${ownerToken}`)
      .send({ title: "x" });
    expect(invalid.status).toBe(400);

    const created = await request(app)
      .post("/v1/raffles")
      .set("Authorization", `Bearer ${ownerToken}`)
      .send({ title: "I2 ownership raffle", type: "ROULETTE" });
    expect(created.status).toBe(201);

    const raffleId = created.body.data.id as string;
    const forbidden = await request(app)
      .get(`/v1/raffles/${raffleId}`)
      .set("Authorization", `Bearer ${otherToken}`);
    const emptyPublish = await request(app)
      .post(`/v1/raffles/${raffleId}/publish`)
      .set("Authorization", `Bearer ${ownerToken}`);

    expect(forbidden.status).toBe(403);
    expect(emptyPublish.status).toBe(409);
  });

  test("I2-PAR-001 enforces unique identifiers and Free import restrictions", async () => {
    const raffle = await request(app)
      .post("/v1/raffles")
      .set("Authorization", `Bearer ${ownerToken}`)
      .send({ title: "I2 participant raffle", type: "RANDOM_PICKER" });
    const raffleId = raffle.body.data.id as string;

    const first = await request(app)
      .post(`/v1/raffles/${raffleId}/participants`)
      .set("Authorization", `Bearer ${ownerToken}`)
      .send({ fullName: "Synthetic Participant", identifier: "i2-id-1" });
    const duplicate = await request(app)
      .post(`/v1/raffles/${raffleId}/participants`)
      .set("Authorization", `Bearer ${ownerToken}`)
      .send({ fullName: "Duplicate Participant", identifier: "i2-id-1" });
    const csvBulk = await request(app)
      .post(`/v1/raffles/${raffleId}/participants/bulk`)
      .set("Authorization", `Bearer ${ownerToken}`)
      .send({
        filename: "synthetic.csv",
        source: "CSV",
        participants: [{ fullName: "Bulk One", identifier: "bulk-1" }],
      });

    expect(first.status).toBe(201);
    expect(first.body.data.identifier).toBe("I2-ID-1");
    expect(duplicate.status).toBe(409);
    expect(csvBulk.status).toBe(403);
  });

  test("I2-EXE-001 persists a complete execution/result/event graph", async () => {
    const created = await request(app)
      .post("/v1/raffles")
      .set("Authorization", `Bearer ${ownerToken}`)
      .send({ title: "I2 complete execution", type: "SLOT", isPublic: true });
    const raffleId = created.body.data.id as string;

    await request(app)
      .post(`/v1/raffles/${raffleId}/participants`)
      .set("Authorization", `Bearer ${ownerToken}`)
      .send({ fullName: "Winner Candidate A", identifier: "candidate-a" });
    await request(app)
      .post(`/v1/raffles/${raffleId}/participants`)
      .set("Authorization", `Bearer ${ownerToken}`)
      .send({ fullName: "Winner Candidate B", identifier: "candidate-b" });
    await request(app)
      .post(`/v1/raffles/${raffleId}/prizes`)
      .set("Authorization", `Bearer ${ownerToken}`)
      .send({ name: "Synthetic Prize", quantity: 1 });

    const published = await request(app)
      .post(`/v1/raffles/${raffleId}/publish`)
      .set("Authorization", `Bearer ${ownerToken}`);
    expect(published.status).toBe(200);

    const info = jest.spyOn(console, "info").mockImplementation(() => undefined);
    const execution = await request(app)
      .post(`/v1/raffles/${raffleId}/executions`)
      .set("Authorization", `Bearer ${ownerToken}`)
      .send({ force: false });
    info.mockRestore();

    expect(execution.status).toBe(201);
    expect(execution.body.data.status).toBe("SUCCESS");
    expect(execution.body.data.result.winners).toHaveLength(1);
    expect(execution.body.data.events).toHaveLength(3);

    const persisted = await prisma.execution.findUnique({
      where: { id: execution.body.data.id },
      include: { raffle: true, result: { include: { winners: true } }, events: true },
    });
    expect(persisted?.raffle.state).toBe("FINISHED");
    expect(persisted?.seedHash).toMatch(/^[a-f0-9]{64}$/);
    expect(persisted?.result?.verificationHash).toMatch(/^[a-f0-9]{64}$/);
    expect(persisted?.result?.winners).toHaveLength(1);
    expect(persisted?.events).toHaveLength(3);

    const publicResult = await request(app).get(
      `/v1/public/results/${persisted?.result?.verificationHash}`,
    );
    const verification = await request(app).get(
      `/v1/public/results/${persisted?.result?.verificationHash}/verify`,
    );
    expect(publicResult.status).toBe(200);
    expect(verification.status).toBe(200);
    expect(verification.body.data.valid).toBe(true);

    const repeated = await request(app)
      .post(`/v1/raffles/${raffleId}/executions`)
      .set("Authorization", `Bearer ${ownerToken}`)
      .send({});
    const removeParticipant = await request(app)
      .delete(
        `/v1/raffles/${raffleId}/participants/${persisted?.result?.winners[0]?.participantId}`,
      )
      .set("Authorization", `Bearer ${ownerToken}`);
    expect(repeated.status).toBe(409);
    expect(removeParticipant.status).toBe(409);
  });

  test("I2-PC-RAF-005 characterizes execution directly from DRAFT", async () => {
    const draftOwner = await createSyntheticUser({ purpose: "draft-owner" });
    const draftOwnerToken = accessTokenFor(draftOwner.user);
    const raffle = await request(app)
      .post("/v1/raffles")
      .set("Authorization", `Bearer ${draftOwnerToken}`)
      .send({ title: "I2 draft characterization", type: "ROULETTE" });
    const raffleId = raffle.body.data.id as string;
    await request(app)
      .post(`/v1/raffles/${raffleId}/participants`)
      .set("Authorization", `Bearer ${draftOwnerToken}`)
      .send({ fullName: "Draft Candidate", identifier: "draft-candidate" });
    await request(app)
      .post(`/v1/raffles/${raffleId}/prizes`)
      .set("Authorization", `Bearer ${draftOwnerToken}`)
      .send({ name: "Draft Prize", quantity: 1 });

    const info = jest.spyOn(console, "info").mockImplementation(() => undefined);
    const execution = await request(app)
      .post(`/v1/raffles/${raffleId}/executions`)
      .set("Authorization", `Bearer ${draftOwnerToken}`)
      .send({ force: false });
    info.mockRestore();

    expect(execution.status).toBe(201);
    expect(execution.body.data.raffle.state).toBe("FINISHED");

    const privateVerification = await request(app).get(
      `/v1/public/results/${execution.body.data.result.verificationHash}/verify`,
    );
    expect(privateVerification.status).toBe(200);
  });

  test("I2-PC-API-002 characterizes malformed UUID as internal error", async () => {
    const response = await request(app)
      .get("/v1/raffles/not-a-uuid")
      .set("Authorization", `Bearer ${ownerToken}`);

    expect(response.status).toBe(500);
    expect(response.body.error.code).toBe("INTERNAL_SERVER_ERROR");
  });
});

