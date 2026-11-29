import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, jest, test } from "@jest/globals";
import request from "supertest";
import app from "../../../src/app";
import { DomainEvent } from "../../../src/infrastructure/events/domain-events";
import { prisma } from "../../../src/infrastructure/prisma/prisma.client";
import { realtimeService } from "../../../src/infrastructure/websocket/realtime.service";
import { paypalGateway } from "../../../src/modules/billing/gateways/paypal.gateway";
import { SubscriptionStatus, UserRole } from "../../../src/shared/enums/domain.enums";
import { Barrier, Gate } from "../helpers/barrier";
import { accessTokenFor, assertI3DatabaseIdentity, cleanI3Database, createSyntheticUser, tableCounts } from "../helpers/database";
import { digestValue, responseEvidence, timeline, writeCaseEvidence } from "../helpers/evidence";

type HttpResponse = Awaited<ReturnType<ReturnType<typeof request>["get"]>>;

describe("I3 dynamic concurrency, atomicity and integrity", () => {
  beforeAll(async () => { await assertI3DatabaseIdentity(); });
  beforeEach(async () => {
    await cleanI3Database();
    jest.spyOn(console, "info").mockImplementation(() => undefined);
  });
  afterEach(async () => {
    jest.restoreAllMocks();
    await cleanI3Database();
  });
  afterAll(async () => { await prisma.$disconnect(); });

  const owner = async (purpose: string, premium = true) => {
    const fixture = await createSyntheticUser({
      purpose,
      role: premium ? UserRole.PREMIUM : UserRole.USER,
      subscriptionStatus: premium ? SubscriptionStatus.ACTIVE : SubscriptionStatus.EXPIRED,
    });
    return { ...fixture, token: accessTokenFor(fixture.user) };
  };

  const createRaffle = async (token: string, title: string) => {
    const response = await request(app).post("/v1/raffles").set("Authorization", `Bearer ${token}`).send({ title, type: "RANDOM_PICKER" });
    expect(response.status).toBe(201);
    return response.body.data as { id: string; state: string };
  };

  const addParticipant = async (token: string, raffleId: string, identifier: string) => {
    const response = await request(app).post(`/v1/raffles/${raffleId}/participants`).set("Authorization", `Bearer ${token}`).send({ fullName: `I3 ${identifier}`, identifier });
    expect(response.status).toBe(201);
    return response.body.data as { id: string };
  };

  const addPrize = async (token: string, raffleId: string, name: string, quantity = 1) => {
    const response = await request(app).post(`/v1/raffles/${raffleId}/prizes`).set("Authorization", `Bearer ${token}`).send({ name, quantity });
    expect(response.status).toBe(201);
    return response.body.data as { id: string };
  };

  const validFixture = async (purpose: string, options: { participants?: number; prizes?: number; publish?: boolean; premium?: boolean } = {}) => {
    const actor = await owner(purpose, options.premium ?? true);
    const raffle = await createRaffle(actor.token, `I3 ${purpose}`);
    const participants = [];
    const prizes = [];
    for (let index = 1; index <= (options.participants ?? 3); index += 1) participants.push(await addParticipant(actor.token, raffle.id, `${purpose}-p-${index}`));
    for (let index = 1; index <= (options.prizes ?? 2); index += 1) prizes.push(await addPrize(actor.token, raffle.id, `${purpose}-prize-${index}`));
    if (options.publish ?? true) {
      const published = await request(app).post(`/v1/raffles/${raffle.id}/publish`).set("Authorization", `Bearer ${actor.token}`);
      expect(published.status).toBe(200);
    }
    return { actor, raffle, participants, prizes };
  };

  const raffleGraph = async (raffleId: string) => {
    const raffle = await prisma.raffle.findUnique({ where: { id: raffleId } });
    const executions = await prisma.execution.findMany({ where: { raffleId }, include: { result: { include: { winners: true } }, events: true }, orderBy: { startedAt: "asc" } });
    return {
      raffle: raffle && { id: raffle.id, state: raffle.state, metrics: raffle.metrics, publicTokenDigest: digestValue(raffle.publicToken) },
      participantsActive: await prisma.participant.count({ where: { raffleId, deletedAt: null } }),
      prizes: await prisma.prize.count({ where: { raffleId } }),
      executions: executions.map((execution) => ({
        id: execution.id, status: execution.status, seedHash: execution.seedHash,
        finishedAt: execution.finishedAt, durationMs: execution.durationMs,
        resultId: execution.result?.id ?? null,
        verificationHash: execution.result?.verificationHash ?? null,
        winners: execution.result?.winners.map((winner) => ({ participantId: winner.participantId, prizeId: winner.prizeId, position: winner.position })) ?? [],
        events: execution.events.map((event) => event.eventType),
      })),
    };
  };

  test("I3-CON-EXE-001 rejects duplicate concurrent execution", async () => {
    const caseId = "I3-CON-EXE-001";
    const fixture = await validFixture("duplicate-execution");
    const initial = await raffleGraph(fixture.raffle.id);
    const barrier = new Barrier(2);
    const original = prisma.execution.findFirst.bind(prisma.execution) as any;
    jest.spyOn(prisma.execution as any, "findFirst").mockImplementation(async (args: any) => {
      const result = await original(args);
      if (args?.where?.raffleId === fixture.raffle.id && args?.where?.status?.in) {
        timeline(caseId, "active-execution-read", { observed: result ? "present" : "absent" });
        await barrier.arrive();
      }
      return result;
    });
    const first = request(app).post(`/v1/raffles/${fixture.raffle.id}/executions`).set("Authorization", `Bearer ${fixture.actor.token}`).send({});
    const second = request(app).post(`/v1/raffles/${fixture.raffle.id}/executions`).set("Authorization", `Bearer ${fixture.actor.token}`).send({});
    const settled = Promise.all([first, second]);
    await barrier.waitUntilReached(); timeline(caseId, "barrier-release", { requests: 2 }); barrier.release();
    const responses = await settled;
    const final = await raffleGraph(fixture.raffle.id);
    const statuses = responses.map((response) => response.status).sort();
    const pass = statuses.join(",") === "201,409" && final.executions.filter((execution) => execution.status === "SUCCESS").length === 1 && final.executions.filter((execution) => execution.resultId).length === 1;
    writeCaseEvidence(caseId, { type: "AP", initial, requests: responses.map(responseEvidence), final, invariants: { oneAdmittedOneRejected: statuses.join(",") === "201,409", oneSuccessfulExecution: final.executions.filter((execution) => execution.status === "SUCCESS").length === 1, oneResult: final.executions.filter((execution) => execution.resultId).length === 1 }, verdict: pass ? "PASS" : "FAIL" });
    expect(pass).toBe(true);
  });

  test("I3-CON-RAF-001A keeps duplicate publish responses coherent", async () => {
    const caseId = "I3-CON-RAF-001A";
    const fixture = await validFixture("duplicate-publish", { publish: false });
    const initial = await raffleGraph(fixture.raffle.id);
    const barrier = new Barrier(2);
    const original = prisma.raffle.findFirst.bind(prisma.raffle) as any;
    jest.spyOn(prisma.raffle as any, "findFirst").mockImplementation(async (args: any) => {
      const result = await original(args);
      if (args?.where?.id === fixture.raffle.id && args?.include?._count) {
        timeline(caseId, "draft-read", { state: result?.state });
        await barrier.arrive();
      }
      return result;
    });
    const pending = Promise.all([
      request(app).post(`/v1/raffles/${fixture.raffle.id}/publish`).set("Authorization", `Bearer ${fixture.actor.token}`),
      request(app).post(`/v1/raffles/${fixture.raffle.id}/publish`).set("Authorization", `Bearer ${fixture.actor.token}`),
    ]);
    await barrier.waitUntilReached(); timeline(caseId, "barrier-release"); barrier.release();
    const responses = await pending;
    const final = await raffleGraph(fixture.raffle.id);
    const returnedDigests = responses.map((response) => digestValue(response.body?.data?.publicToken));
    const coherent = responses.every((response) => response.status === 200) && returnedDigests.every((digest) => digest === final.raffle?.publicTokenDigest);
    writeCaseEvidence(caseId, { type: "CAR", initial, requests: responses.map(responseEvidence), returnedTokenDigests: returnedDigests, final, invariants: { everySuccessfulResponseMatchesPersistedToken: coherent }, verdict: coherent ? "PASS" : "FAIL" });
    expect(coherent).toBe(true);
  });

  test("I3-CON-RAF-001C serializes publish against cancel", async () => {
    const caseId = "I3-CON-RAF-001C";
    const fixture = await validFixture("publish-cancel", { publish: false });
    const initial = await raffleGraph(fixture.raffle.id);
    const barrier = new Barrier(2);
    const original = prisma.raffle.findFirst.bind(prisma.raffle) as any;
    jest.spyOn(prisma.raffle as any, "findFirst").mockImplementation(async (args: any) => {
      const result = await original(args);
      if (args?.where?.id === fixture.raffle.id && args?.include?._count) {
        timeline(caseId, "shared-draft-read", { state: result?.state });
        await barrier.arrive();
      }
      return result;
    });
    const pending = Promise.all([
      request(app).post(`/v1/raffles/${fixture.raffle.id}/publish`).set("Authorization", `Bearer ${fixture.actor.token}`),
      request(app).post(`/v1/raffles/${fixture.raffle.id}/cancel`).set("Authorization", `Bearer ${fixture.actor.token}`),
    ]);
    await barrier.waitUntilReached(); timeline(caseId, "barrier-release"); barrier.release();
    const [publish, cancel] = await pending;
    const final = await raffleGraph(fixture.raffle.id);
    const serialized = !(publish.status === 200 && cancel.status === 200);
    writeCaseEvidence(caseId, { type: "AP/CAR", initial, requests: { publish: responseEvidence(publish), cancel: responseEvidence(cancel) }, final, invariants: { notTwoContradictorySuccesses: serialized }, verdict: serialized ? "PASS" : "FAIL" });
    expect(serialized).toBe(true);
  });

  test("I3-CON-EXE-002 prevents SUCCESS result followed by cancellation", async () => {
    const caseId = "I3-CON-EXE-002";
    const fixture = await validFixture("execute-cancel");
    const initial = await raffleGraph(fixture.raffle.id);
    const cancelGate = new Gate();
    const original = prisma.raffle.findFirst.bind(prisma.raffle) as any;
    jest.spyOn(prisma.raffle as any, "findFirst").mockImplementation(async (args: any) => {
      const result = await original(args);
      if (args?.where?.id === fixture.raffle.id && args?.include?._count) {
        timeline(caseId, "cancel-validated", { state: result?.state });
        await cancelGate.hold();
      }
      return result;
    });
    const cancelPromise = request(app).post(`/v1/raffles/${fixture.raffle.id}/cancel`).set("Authorization", `Bearer ${fixture.actor.token}`).then((response) => response);
    await cancelGate.entered;
    const execution = await request(app).post(`/v1/raffles/${fixture.raffle.id}/executions`).set("Authorization", `Bearer ${fixture.actor.token}`).send({});
    timeline(caseId, "execution-completed", { status: execution.status });
    cancelGate.release();
    const cancel = await cancelPromise;
    const final = await raffleGraph(fixture.raffle.id);
    const inconsistent = final.raffle?.state === "CANCELLED" && final.executions.some((item) => item.status === "SUCCESS" && item.resultId);
    writeCaseEvidence(caseId, { type: "AP", initial, requests: { execution: responseEvidence(execution), cancel: responseEvidence(cancel) }, final, invariants: { noSuccessResultWithCancelledRaffle: !inconsistent }, verdict: inconsistent ? "FAIL" : "PASS" });
    expect(inconsistent).toBe(false);
  });

  const participantRace = async (mode: "ADD" | "DELETE") => {
    const caseId = `I3-CON-PAR-001-${mode}`;
    const fixture = await validFixture(`participant-${mode.toLowerCase()}`);
    const initial = await raffleGraph(fixture.raffle.id);
    const guardGate = new Gate();
    const executionGate = new Gate();
    let heldGuard = false; let heldExecution = false;
    const originalFind = prisma.execution.findFirst.bind(prisma.execution) as any;
    jest.spyOn(prisma.execution as any, "findFirst").mockImplementation(async (args: any) => {
      const result = await originalFind(args);
      if (!heldGuard && args?.where?.raffleId === fixture.raffle.id && args?.where?.status?.in) {
        heldGuard = true; timeline(caseId, "participant-guard-passed", { active: Boolean(result) }); await guardGate.hold();
      }
      return result;
    });
    const originalCreate = prisma.execution.create.bind(prisma.execution) as any;
    jest.spyOn(prisma.execution as any, "create").mockImplementation(async (args: any) => {
      const created = await originalCreate(args);
      if (!heldExecution && args?.data?.raffleId === fixture.raffle.id) {
        heldExecution = true; timeline(caseId, "execution-snapshot-taken"); await executionGate.hold();
      }
      return created;
    });
    const mutationPromise = mode === "ADD"
      ? request(app).post(`/v1/raffles/${fixture.raffle.id}/participants`).set("Authorization", `Bearer ${fixture.actor.token}`).send({ fullName: "Late participant", identifier: "late-participant" }).then((response) => response)
      : request(app).delete(`/v1/raffles/${fixture.raffle.id}/participants/${fixture.participants[0].id}`).set("Authorization", `Bearer ${fixture.actor.token}`).then((response) => response);
    await guardGate.entered;
    const executionPromise = request(app).post(`/v1/raffles/${fixture.raffle.id}/executions`).set("Authorization", `Bearer ${fixture.actor.token}`).send({}).then((response) => response);
    await executionGate.entered;
    guardGate.release();
    const mutation = await mutationPromise;
    timeline(caseId, "mutation-persisted", { status: mutation.status });
    executionGate.release();
    const execution = await executionPromise;
    const final = await raffleGraph(fixture.raffle.id);
    const serialized = mutation.status >= 400;
    writeCaseEvidence(caseId, { parentCase: "I3-CON-PAR-001", type: "AP", initial, requests: { mutation: responseEvidence(mutation), execution: responseEvidence(execution) }, final, invariants: { mutationRejectedAfterExecutionSnapshot: serialized }, verdict: serialized ? "PASS" : "FAIL" });
    return serialized;
  };

  test("I3-CON-PAR-001-ADD blocks participant addition after execution snapshot", async () => { expect(await participantRace("ADD")).toBe(true); });
  test("I3-CON-PAR-001-DELETE blocks participant deletion after execution snapshot", async () => { expect(await participantRace("DELETE")).toBe(true); });

  test("I3-CON-PRI-001 characterizes prize deletion during execution", async () => {
    const caseId = "I3-CON-PRI-001";
    const fixture = await validFixture("prize-delete", { prizes: 1 });
    const initial = await raffleGraph(fixture.raffle.id);
    const removalGate = new Gate(); const executionGate = new Gate();
    const originalFind = prisma.prize.findFirst.bind(prisma.prize) as any;
    jest.spyOn(prisma.prize as any, "findFirst").mockImplementation(async (args: any) => {
      const result = await originalFind(args);
      if (args?.where?.id === fixture.prizes[0].id) { timeline(caseId, "prize-removal-validated"); await removalGate.hold(); }
      return result;
    });
    const originalCreate = prisma.execution.create.bind(prisma.execution) as any;
    jest.spyOn(prisma.execution as any, "create").mockImplementation(async (args: any) => {
      const result = await originalCreate(args);
      if (args?.data?.raffleId === fixture.raffle.id) { timeline(caseId, "execution-snapshot-taken"); await executionGate.hold(); }
      return result;
    });
    const removalPromise = request(app).delete(`/v1/raffles/${fixture.raffle.id}/prizes/${fixture.prizes[0].id}`).set("Authorization", `Bearer ${fixture.actor.token}`).then((response) => response);
    await removalGate.entered;
    const executionPromise = request(app).post(`/v1/raffles/${fixture.raffle.id}/executions`).set("Authorization", `Bearer ${fixture.actor.token}`).send({}).then((response) => response);
    await executionGate.entered;
    removalGate.release(); const removal = await removalPromise; executionGate.release(); const execution = await executionPromise;
    const final = await raffleGraph(fixture.raffle.id);
    const safe = removal.status >= 400;
    writeCaseEvidence(caseId, { type: "CAR", initial, requests: { removal: responseEvidence(removal), execution: responseEvidence(execution) }, final, invariants: { prizeMutationRejectedDuringExecution: safe, noPartialResultOnFailure: final.executions.every((item) => item.status !== "FAILED" || !item.resultId) }, verdict: safe ? "PASS" : "FAIL" });
    expect(safe).toBe(true);
  });

  test("I3-CON-PAY-001 preserves concurrent capture idempotency", async () => {
    const caseId = "I3-CON-PAY-001";
    const actor = await owner("payment-capture", false);
    const plans = await request(app).get("/v1/billing/plans");
    const premium = plans.body.data.find((plan: { name: string }) => plan.name === "Premium Mensual");
    const order = await request(app).post("/v1/billing/paypal/create-order").set("Authorization", `Bearer ${actor.token}`).send({ planId: premium.id });
    expect(order.status).toBe(201);
    const initial = await tableCounts();
    const barrier = new Barrier(2);
    const original = paypalGateway.captureOrder.bind(paypalGateway) as any;
    jest.spyOn(paypalGateway, "captureOrder").mockImplementation(async (orderId: string) => {
      const result = await original(orderId);
      timeline(caseId, "gateway-completed", { orderIdDigest: digestValue(orderId) });
      await barrier.arrive();
      return result;
    });
    const pending = Promise.all([
      request(app).post("/v1/billing/paypal/capture-order").set("Authorization", `Bearer ${actor.token}`).send({ orderId: order.body.data.orderId }),
      request(app).post("/v1/billing/paypal/capture-order").set("Authorization", `Bearer ${actor.token}`).send({ orderId: order.body.data.orderId }),
    ]);
    await barrier.waitUntilReached(); timeline(caseId, "barrier-release"); barrier.release();
    const responses = await pending;
    const audits = await prisma.auditLog.count({ where: { action: DomainEvent.PaymentApproved, entityId: order.body.data.subscription.id } });
    const activeSubscriptions = await prisma.subscription.count({ where: { userId: actor.user.id, isActive: true } });
    const payment = await prisma.payment.findUnique({ where: { transactionReference: order.body.data.orderId } });
    const final = { counts: await tableCounts(), audits, activeSubscriptions, paymentStatus: payment?.status, user: await prisma.user.findUnique({ where: { id: actor.user.id }, select: { role: true, subscriptionStatus: true } }) };
    const explicitlyIdempotent = responses.filter((response) => response.body?.data?.alreadyCaptured === true).length === 1;
    const pass = responses.every((response) => response.status === 200) && audits === 1 && activeSubscriptions === 1 && explicitlyIdempotent;
    writeCaseEvidence(caseId, { type: "AP", initial, requests: responses.map(responseEvidence), final, invariants: { oneApprovalAudit: audits === 1, oneActiveSubscription: activeSubscriptions === 1, oneRequestReportedAlreadyCaptured: explicitlyIdempotent }, verdict: pass ? "PASS" : "FAIL" });
    expect(pass).toBe(true);
  });

  test("I3-CON-LIM-001 enforces Free raffle maximum concurrently", async () => {
    const caseId = "I3-CON-LIM-001";
    const actor = await owner("raffle-limit", false);
    await createRaffle(actor.token, "I3 limit existing 1"); await createRaffle(actor.token, "I3 limit existing 2");
    const initial = { counts: await tableCounts(), userRaffles: await prisma.raffle.count({ where: { userId: actor.user.id, deletedAt: null } }) };
    const barrier = new Barrier(2); const original = prisma.raffle.count.bind(prisma.raffle) as any;
    jest.spyOn(prisma.raffle as any, "count").mockImplementation(async (args: any) => {
      const result = await original(args);
      if (args?.where?.userId === actor.user.id) { timeline(caseId, "quota-read", { count: result }); await barrier.arrive(); }
      return result;
    });
    const pending = Promise.all([
      request(app).post("/v1/raffles").set("Authorization", `Bearer ${actor.token}`).send({ title: "I3 concurrent raffle A", type: "RANDOM_PICKER" }),
      request(app).post("/v1/raffles").set("Authorization", `Bearer ${actor.token}`).send({ title: "I3 concurrent raffle B", type: "RANDOM_PICKER" }),
    ]);
    await barrier.waitUntilReached(); barrier.release(); const responses = await pending;
    const finalCount = await prisma.raffle.count({ where: { userId: actor.user.id, deletedAt: null } });
    const pass = finalCount <= 3 && responses.filter((response) => response.status === 201).length === 1;
    writeCaseEvidence(caseId, { type: "AP", initial, requests: responses.map(responseEvidence), final: { userRaffles: finalCount }, invariants: { maximumThree: finalCount <= 3 }, verdict: pass ? "PASS" : "FAIL" });
    expect(pass).toBe(true);
  });

  test("I3-CON-LIM-002 enforces Free participant maximum concurrently", async () => {
    const caseId = "I3-CON-LIM-002";
    const actor = await owner("participant-limit", false); const raffle = await createRaffle(actor.token, "I3 participant limit");
    for (let index = 1; index <= 24; index += 1) await addParticipant(actor.token, raffle.id, `limit-p-${index}`);
    const initial = { activeParticipants: await prisma.participant.count({ where: { raffleId: raffle.id, deletedAt: null } }) };
    const barrier = new Barrier(2); const original = prisma.participant.count.bind(prisma.participant) as any;
    jest.spyOn(prisma.participant as any, "count").mockImplementation(async (args: any) => {
      const result = await original(args);
      if (args?.where?.raffleId === raffle.id && args?.where?.deletedAt === null) { timeline(caseId, "quota-read", { count: result }); await barrier.arrive(); }
      return result;
    });
    const pending = Promise.all([
      request(app).post(`/v1/raffles/${raffle.id}/participants`).set("Authorization", `Bearer ${actor.token}`).send({ fullName: "Limit A", identifier: "limit-a" }),
      request(app).post(`/v1/raffles/${raffle.id}/participants`).set("Authorization", `Bearer ${actor.token}`).send({ fullName: "Limit B", identifier: "limit-b" }),
    ]);
    await barrier.waitUntilReached(); barrier.release(); const responses = await pending;
    const finalCount = await prisma.participant.count({ where: { raffleId: raffle.id, deletedAt: null } });
    const pass = finalCount <= 25 && responses.filter((response) => response.status === 201).length === 1;
    writeCaseEvidence(caseId, { type: "AP", initial, requests: responses.map(responseEvidence), final: { activeParticipants: finalCount }, invariants: { maximumTwentyFive: finalCount <= 25 }, verdict: pass ? "PASS" : "FAIL" });
    expect(pass).toBe(true);
  });

  test("I3-CON-LIM-003 enforces monthly execution maximum concurrently", async () => {
    const caseId = "I3-CON-LIM-003";
    const actor = await owner("execution-limit", false);
    const first = await createRaffle(actor.token, "I3 execution limit A"); const second = await createRaffle(actor.token, "I3 execution limit B");
    await addParticipant(actor.token, first.id, "limit-exe-a"); await addPrize(actor.token, first.id, "Limit prize A");
    await addParticipant(actor.token, second.id, "limit-exe-b"); await addPrize(actor.token, second.id, "Limit prize B");
    const now = new Date(); const periodStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)); const periodEnd = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1));
    await prisma.usageMetric.create({ data: { userId: actor.user.id, metricType: "FREE_EXECUTIONS", metricValue: 4, periodStart, periodEnd } });
    const initial = { usage: 4 };
    const barrier = new Barrier(2); let guarded = 0; const original = prisma.usageMetric.findFirst.bind(prisma.usageMetric) as any;
    jest.spyOn(prisma.usageMetric as any, "findFirst").mockImplementation(async (args: any) => {
      const result = await original(args);
      if (guarded < 2 && args?.where?.userId === actor.user.id && args?.where?.metricType === "FREE_EXECUTIONS") { guarded += 1; timeline(caseId, "usage-read", { value: result?.metricValue }); await barrier.arrive(); }
      return result;
    });
    const pending = Promise.all([
      request(app).post(`/v1/raffles/${first.id}/executions`).set("Authorization", `Bearer ${actor.token}`).send({}),
      request(app).post(`/v1/raffles/${second.id}/executions`).set("Authorization", `Bearer ${actor.token}`).send({}),
    ]);
    await barrier.waitUntilReached(); barrier.release(); const responses = await pending;
    const metrics = await prisma.usageMetric.findMany({ where: { userId: actor.user.id, metricType: "FREE_EXECUTIONS", periodStart, periodEnd } });
    const totalUsage = metrics.reduce((sum, metric) => sum + metric.metricValue, 0);
    const pass = totalUsage <= 5 && responses.filter((response) => response.status === 201).length === 1 && metrics.length === 1;
    writeCaseEvidence(caseId, { type: "AP", initial, requests: responses.map(responseEvidence), final: { totalUsage, metricRows: metrics.length }, invariants: { maximumFive: totalUsage <= 5, oneMetricRow: metrics.length === 1 }, verdict: pass ? "PASS" : "FAIL" });
    expect(pass).toBe(true);
  });

  test("I3-ATO-EXE-001 rolls back the principal execution transaction", async () => {
    const caseId = "I3-ATO-EXE-001"; const fixture = await validFixture("rollback-main", { publish: false }); const initial = await raffleGraph(fixture.raffle.id);
    const originalTransaction = (prisma.$transaction as any).bind(prisma); let injected = false;
    jest.spyOn(prisma as any, "$transaction").mockImplementation(async (operation: any, ...rest: any[]) => {
      if (typeof operation !== "function") return originalTransaction(operation, ...rest);
      return originalTransaction(async (tx: any) => {
        const wrapped = new Proxy(tx, { get(target, property) {
          if (property !== "raffle") return target[property];
          return new Proxy(target.raffle, { get(raffleTarget, raffleProperty) {
            if (raffleProperty !== "update") return raffleTarget[raffleProperty];
            return async (args: any) => {
              if (args?.data?.state === "FINISHED") { injected = true; timeline(caseId, "fault-injected", { point: "transaction-before-finish-raffle" }); throw new Error("I3 controlled in-transaction failure"); }
              return raffleTarget.update(args);
            };
          } });
        } });
        return operation(wrapped);
      }, ...rest);
    });
    const response = await request(app).post(`/v1/raffles/${fixture.raffle.id}/executions`).set("Authorization", `Bearer ${fixture.actor.token}`).send({});
    const final = await raffleGraph(fixture.raffle.id);
    const failed = final.executions.find((execution) => execution.status === "FAILED");
    const pass = injected && response.status >= 500 && Boolean(failed) && !failed?.resultId && failed?.winners.length === 0 && final.raffle?.state !== "FINISHED";
    writeCaseEvidence(caseId, { type: "AP", initial, faultInjection: { injected, point: "inside transaction after result creation path and before raffle FINISHED" }, requests: [responseEvidence(response)], final, invariants: { failedExecutionRecorded: Boolean(failed), noResult: !failed?.resultId, noWinners: failed?.winners.length === 0, raffleNotFinished: final.raffle?.state !== "FINISHED" }, verdict: pass ? "PASS" : "FAIL" });
    expect(pass).toBe(true);
  });

  test("I3-ATO-EXE-002 remains consistent after a post-commit failure", async () => {
    const caseId = "I3-ATO-EXE-002"; const fixture = await validFixture("postcommit-failure", { publish: false }); const initial = await raffleGraph(fixture.raffle.id);
    const original = realtimeService.emit.bind(realtimeService) as any; let injected = false;
    jest.spyOn(realtimeService, "emit").mockImplementation(async (executionId: string, type: string, payload: unknown) => {
      if (type === DomainEvent.ResultGenerated) { injected = true; timeline(caseId, "fault-injected", { point: "ResultGenerated" }); throw new Error("I3 controlled post-commit failure"); }
      return original(executionId, type, payload);
    });
    const response = await request(app).post(`/v1/raffles/${fixture.raffle.id}/executions`).set("Authorization", `Bearer ${fixture.actor.token}`).send({});
    const final = await raffleGraph(fixture.raffle.id);
    const inconsistent = final.executions.some((execution) => execution.status === "FAILED" && execution.resultId) || (final.raffle?.state === "FINISHED" && final.executions.some((execution) => execution.status === "FAILED"));
    writeCaseEvidence(caseId, { type: "AP/CAR", initial, faultInjection: { injected, point: "after transaction commit at ResultGenerated" }, requests: [responseEvidence(response)], final, invariants: { noFailedExecutionWithResult: !final.executions.some((execution) => execution.status === "FAILED" && execution.resultId), noFinishedRaffleWithFailedExecution: !(final.raffle?.state === "FINISHED" && final.executions.some((execution) => execution.status === "FAILED")) }, verdict: inconsistent ? "FAIL" : "PASS" });
    expect(inconsistent).toBe(false);
  });

  test("I3-ATO-PAR-001 keeps the losing concurrent import atomic", async () => {
    const caseId = "I3-ATO-PAR-001"; const fixture = await validFixture("bulk-race", { participants: 0, prizes: 0, publish: false }); const initial = await raffleGraph(fixture.raffle.id);
    const barrier = new Barrier(2); const original = prisma.participant.findMany.bind(prisma.participant) as any;
    jest.spyOn(prisma.participant as any, "findMany").mockImplementation(async (args: any) => {
      const result = await original(args);
      if (args?.where?.raffleId === fixture.raffle.id && args?.where?.identifier?.in) { timeline(caseId, "duplicate-precheck", { matches: result.length }); await barrier.arrive(); }
      return result;
    });
    const payload = { filename: "i3-race.csv", source: "CSV", participants: [{ fullName: "I3 same", identifier: "same-id" }] };
    const pending = Promise.all([
      request(app).post(`/v1/raffles/${fixture.raffle.id}/participants/bulk`).set("Authorization", `Bearer ${fixture.actor.token}`).send(payload),
      request(app).post(`/v1/raffles/${fixture.raffle.id}/participants/bulk`).set("Authorization", `Bearer ${fixture.actor.token}`).send(payload),
    ]);
    await barrier.waitUntilReached(); barrier.release(); const responses = await pending;
    const participantCount = await prisma.participant.count({ where: { raffleId: fixture.raffle.id } }); const jobCount = await prisma.importJob.count({ where: { raffleId: fixture.raffle.id } });
    const pass = responses.filter((response) => response.status === 201).length === 1 && participantCount === 1 && jobCount === 1;
    writeCaseEvidence(caseId, { type: "AP", initial, requests: responses.map(responseEvidence), final: { participantCount, jobCount }, invariants: { oneSuccessfulImport: responses.filter((response) => response.status === 201).length === 1, oneParticipant: participantCount === 1, noPartialImportJob: jobCount === 1 }, verdict: pass ? "PASS" : "FAIL" });
    expect(pass).toBe(true);
  });

  test("I3-ATO-PAY-001 characterizes gateway failure after subscription creation", async () => {
    const caseId = "I3-ATO-PAY-001"; const actor = await owner("order-failure", false); const plans = await request(app).get("/v1/billing/plans"); const premium = plans.body.data.find((plan: { name: string }) => plan.name === "Premium Mensual"); const initial = await tableCounts();
    jest.spyOn(paypalGateway, "createOrder").mockImplementation(async () => { timeline(caseId, "fault-injected", { point: "gateway-create-order" }); throw new Error("I3 controlled gateway failure"); });
    const response = await request(app).post("/v1/billing/paypal/create-order").set("Authorization", `Bearer ${actor.token}`).send({ planId: premium.id });
    const subscriptions = await prisma.subscription.findMany({ where: { userId: actor.user.id }, include: { payments: true } });
    const orphanCount = subscriptions.filter((subscription) => !subscription.isActive && subscription.payments.length === 0).length;
    writeCaseEvidence(caseId, { type: "CAR", initial, faultInjection: { point: "after subscription creation, before payment creation" }, requests: [responseEvidence(response)], final: { subscriptions: subscriptions.length, orphanCount }, invariants: { noUntrackedOrphanSubscription: orphanCount === 0 }, verdict: orphanCount === 0 ? "PASS" : "CHARACTERIZED_ORPHAN" });
    expect(response.status).toBeGreaterThanOrEqual(500);
  });

  test("I3-INT-RES-001 validates a healthy persisted execution graph", async () => {
    const caseId = "I3-INT-RES-001"; const fixture = await validFixture("healthy-integrity"); const initial = await raffleGraph(fixture.raffle.id);
    const response = await request(app).post(`/v1/raffles/${fixture.raffle.id}/executions`).set("Authorization", `Bearer ${fixture.actor.token}`).send({});
    const final = await raffleGraph(fixture.raffle.id); const execution = final.executions[0];
    const positions = execution?.winners.map((winner) => winner.position) ?? [];
    const pass = response.status === 201 && execution?.status === "SUCCESS" && final.raffle?.state === "FINISHED" && Boolean(execution?.resultId) && execution?.events.includes(DomainEvent.ExecutionStarted) && execution?.events.includes(DomainEvent.ResultGenerated) && execution?.events.includes(DomainEvent.ExecutionFinished) && new Set(execution?.winners.map((winner) => winner.participantId)).size === execution?.winners.length && positions.every((position, index) => position === index + 1);
    writeCaseEvidence(caseId, { type: "AP", initial, requests: [responseEvidence(response)], final, invariants: { successHasResult: execution?.status === "SUCCESS" && Boolean(execution?.resultId), raffleFinished: final.raffle?.state === "FINISHED", requiredEvents: [DomainEvent.ExecutionStarted, DomainEvent.ResultGenerated, DomainEvent.ExecutionFinished].every((event) => execution?.events.includes(event)), uniqueParticipants: new Set(execution?.winners.map((winner) => winner.participantId)).size === execution?.winners.length, contiguousPositions: positions.every((position, index) => position === index + 1) }, verdict: pass ? "PASS" : "FAIL" });
    expect(pass).toBe(true);
  });
});
