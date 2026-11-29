import crypto from "crypto";
import { describe, expect, it, jest } from "@jest/globals";
import {
  RANDOM_ENGINE_VERSION,
  randomEngine,
  type WinnerSelection,
} from "../../../../src/modules/executions/engine/random-engine";
import { sha256 } from "../../../../src/shared/utils/tokens";
import {
  PARTICIPANTS,
  PRIZES,
  SEED_S1,
  SEED_S2,
  participantsFixture,
  prizesFixture,
} from "../../../fixtures/random-engine.fixtures";

const independentSha256 = (value: string): string =>
  crypto.createHash("sha256").update(value).digest("hex");

const baseVerificationParams = (winners: WinnerSelection[]) => ({
  seedHash: independentSha256(SEED_S1),
  raffleId: "raffle-test-1",
  executionId: "execution-test-1",
  participantIds: PARTICIPANTS.map(({ id }) => id),
  winners,
});

describe("Random Engine — I1-RNG", () => {
  it("I1-RNG-001 [PA/P0] genera una semilla criptográfica coherente", () => {
    const result = randomEngine.generateSeed();

    expect(result.seed).toMatch(/^[a-f0-9]{64}$/);
    expect(result.seedHash).toBe(independentSha256(result.seed));
  });

  it("I1-RNG-002 [PA/P0] usa exactamente 32 bytes y produce el vector controlado", () => {
    const randomBytes = jest.spyOn(crypto, "randomBytes") as unknown as ReturnType<typeof jest.fn>;
    randomBytes.mockReturnValue(Buffer.alloc(32, 0xab));

    const result = randomEngine.generateSeed();

    expect(randomBytes).toHaveBeenCalledWith(32);
    expect(result).toEqual({
      seed: "ab".repeat(32),
      seedHash: independentSha256("ab".repeat(32)),
    });
  });

  it("I1-RNG-003 [PA/P0] repite ganadores, premios, posiciones y proofs", () => {
    const params = {
      seed: SEED_S1,
      participants: participantsFixture(),
      prizes: prizesFixture(),
    };

    expect(randomEngine.selectWinners(params)).toEqual(randomEngine.selectWinners(params));
  });

  it("I1-RNG-004 [PA/P0] canonicaliza el orden de participantes", () => {
    const forward = randomEngine.selectWinners({
      seed: SEED_S1,
      participants: participantsFixture(),
      prizes: prizesFixture(),
    });
    const reverse = randomEngine.selectWinners({
      seed: SEED_S1,
      participants: participantsFixture().reverse(),
      prizes: prizesFixture(),
    });

    expect(reverse).toEqual(forward);
  });

  it("I1-RNG-005 [PA/P0] entrega la cardinalidad solicitada por premios", () => {
    const winners = randomEngine.selectWinners({
      seed: SEED_S1,
      participants: participantsFixture(),
      prizes: prizesFixture(),
    });

    expect(winners).toHaveLength(3);
    expect(winners.map(({ position }) => position)).toEqual([1, 2, 3]);
  });

  it("I1-RNG-006 [PA/P0] limita ganadores al pool disponible", () => {
    const winners = randomEngine.selectWinners({
      seed: SEED_S1,
      participants: participantsFixture().slice(0, 2),
      prizes: [{ id: "prize-many", quantity: 8 }],
    });

    expect(winners).toHaveLength(2);
  });

  it("I1-RNG-007 [PA/P0] devuelve vacío para participantes vacíos", () => {
    expect(
      randomEngine.selectWinners({
        seed: SEED_S1,
        participants: [],
        prizes: prizesFixture(),
      }),
    ).toEqual([]);
  });

  it("I1-RNG-008 [PM/P1] conserva los fallbacks omitido, dos y cero", () => {
    const select = (fallbackWinnersCount?: number) =>
      randomEngine.selectWinners({
        seed: SEED_S1,
        participants: participantsFixture(),
        prizes: [],
        ...(fallbackWinnersCount === undefined ? {} : { fallbackWinnersCount }),
      });

    expect(select()).toHaveLength(1);
    expect(select(2)).toHaveLength(2);
    expect(select(0)).toEqual([]);
  });

  it("I1-RNG-009 [PA/P0] excluye un ganador reciente cuando hay elegibles", () => {
    const firstWinner = randomEngine.selectWinners({
      seed: SEED_S1,
      participants: participantsFixture(),
      prizes: [],
    })[0];
    const winners = randomEngine.selectWinners({
      seed: SEED_S1,
      participants: participantsFixture(),
      prizes: [{ id: "prize-1", quantity: 2 }],
      excludedParticipantIds: [firstWinner.participantId],
    });

    expect(winners.map(({ participantId }) => participantId)).not.toContain(
      firstWinner.participantId,
    );
  });

  it("I1-RNG-010 [PC/P0] caracteriza el fallback actual al pool total", () => {
    const excludedParticipantIds: string[] = PARTICIPANTS.slice(0, 4).map(({ id }) => id);
    const winners = randomEngine.selectWinners({
      seed: SEED_S1,
      participants: participantsFixture(),
      prizes: prizesFixture(),
      excludedParticipantIds,
    });

    expect(winners).toHaveLength(3);
    expect(winners.some(({ participantId }) => excludedParticipantIds.includes(participantId))).toBe(
      true,
    );
  });

  it("I1-RNG-011 [PA/P0] asigna slots Z1, Z1, Z2 y posiciones consecutivas", () => {
    const winners = randomEngine.selectWinners({
      seed: SEED_S1,
      participants: participantsFixture(),
      prizes: prizesFixture(),
    });

    expect(winners.map(({ prizeId }) => prizeId)).toEqual(["prize-1", "prize-1", "prize-2"]);
    expect(winners.map(({ position }) => position)).toEqual([1, 2, 3]);
  });

  it("I1-RNG-012 [PA/P0] no muta entradas congeladas ni repite IDs únicos", () => {
    const participants = Object.freeze(participantsFixture().map((value) => Object.freeze(value)));
    const prizes = Object.freeze(prizesFixture().map((value) => Object.freeze(value)));
    const before = JSON.stringify({ participants, prizes });

    const winners = randomEngine.selectWinners({
      seed: SEED_S1,
      participants: participants as unknown as ReturnType<typeof participantsFixture>,
      prizes: prizes as unknown as ReturnType<typeof prizesFixture>,
    });

    expect(JSON.stringify({ participants, prizes })).toBe(before);
    expect(new Set(winners.map(({ participantId }) => participantId)).size).toBe(winners.length);
  });

  it("I1-RNG-013 [PA/P0] deriva el mismo proof con seedHash omitido o explícito", () => {
    const base = {
      seed: SEED_S1,
      participants: participantsFixture(),
      prizes: prizesFixture(),
    };

    expect(randomEngine.selectWinners(base)).toEqual(
      randomEngine.selectWinners({ ...base, seedHash: independentSha256(SEED_S1) }),
    );
  });

  it("I1-RNG-014 [PA/P0] calcula un proof SHA-256 independiente de 64 hex", () => {
    const seedHash = independentSha256(SEED_S1);
    const winner = randomEngine.selectWinners({
      seed: SEED_S1,
      seedHash,
      participants: participantsFixture(),
      prizes: [],
    })[0];
    const expected = independentSha256(
      JSON.stringify({
        algorithm: RANDOM_ENGINE_VERSION,
        seedHash,
        participantId: winner.participantId,
        prizeId: winner.prizeId,
        position: winner.position,
      }),
    );

    expect(winner.selectionProof).toMatch(/^[a-f0-9]{64}$/);
    expect(winner.selectionProof).toBe(expected);
  });

  it("I1-RNG-015 [PA/P0] canonicaliza IDs de participantes en verification hash", () => {
    const winners = randomEngine.selectWinners({
      seed: SEED_S1,
      participants: participantsFixture(),
      prizes: prizesFixture(),
    });
    const params = baseVerificationParams(winners);

    expect(randomEngine.buildVerificationHash(params)).toBe(
      randomEngine.buildVerificationHash({
        ...params,
        participantIds: [...params.participantIds].reverse(),
      }),
    );
  });

  it("I1-RNG-016 [PA/P0] conserva como significativo el orden de winners", () => {
    const winners = randomEngine.selectWinners({
      seed: SEED_S1,
      participants: participantsFixture(),
      prizes: prizesFixture(),
    });
    const params = baseVerificationParams(winners);

    expect(randomEngine.buildVerificationHash(params)).not.toBe(
      randomEngine.buildVerificationHash({ ...params, winners: [...winners].reverse() }),
    );
  });

  it("I1-RNG-017 [PA/P0] cambia el hash al variar cada campo del snapshot", () => {
    const winners = randomEngine.selectWinners({
      seed: SEED_S1,
      participants: participantsFixture(),
      prizes: prizesFixture(),
    });
    const immutableWinners = Object.freeze(
      winners.map((winner) => Object.freeze({ ...winner })),
    ) as unknown as WinnerSelection[];
    const params = baseVerificationParams(immutableWinners);
    const baseline = randomEngine.buildVerificationHash(params);
    const firstWinner = immutableWinners[0];
    const participantIdReplacement = params.participantIds.find(
      (participantId) => participantId !== firstWinner.participantId,
    );
    const replaceFirstWinner = (
      changes: Partial<WinnerSelection>,
    ): WinnerSelection[] => [
      { ...firstWinner, ...changes },
      ...immutableWinners.slice(1),
    ];

    expect(participantIdReplacement).toBeDefined();
    const variants = [
      { ...params, seedHash: independentSha256(SEED_S2) },
      { ...params, raffleId: "raffle-test-2" },
      { ...params, executionId: "execution-test-2" },
      { ...params, participantIds: [...params.participantIds, "participant-extra"] },
      {
        ...params,
        winners: replaceFirstWinner({ selectionProof: "f".repeat(64) }),
      },
      {
        ...params,
        winners: replaceFirstWinner({ participantId: participantIdReplacement }),
      },
      {
        ...params,
        winners: replaceFirstWinner({
          prizeId: firstWinner.prizeId === "prize-1" ? "prize-2" : "prize-1",
        }),
      },
      {
        ...params,
        winners: replaceFirstWinner({ position: firstWinner.position + 1 }),
      },
    ];

    for (const variant of variants) {
      expect(randomEngine.buildVerificationHash(variant)).not.toBe(baseline);
    }
    expect(immutableWinners).toEqual(winners);
  });

  it("I1-RNG-018 [PM/P1] estabiliza defaults y sensibiliza valores explícitos", () => {
    const winners = randomEngine.selectWinners({
      seed: SEED_S1,
      participants: participantsFixture(),
      prizes: prizesFixture(),
    });
    const params = baseVerificationParams(winners);
    const defaultLimitations = [
      "El hash prueba integridad del snapshot, semilla y ganadores persistidos; no revela la semilla secreta original.",
      "En espacios muestrales pequeños pueden ocurrir repeticiones legítimas entre ejecuciones independientes.",
    ];
    const baseline = randomEngine.buildVerificationHash(params);

    expect(
      randomEngine.buildVerificationHash({
        ...params,
        algorithm: RANDOM_ENGINE_VERSION,
        limitations: defaultLimitations,
      }),
    ).toBe(baseline);
    expect(randomEngine.buildVerificationHash({ ...params, algorithm: "TEST_ALGORITHM" })).not.toBe(
      baseline,
    );
    expect(randomEngine.buildVerificationHash({ ...params, limitations: ["test limitation"] })).not.toBe(
      baseline,
    );
  });

  it("I1-RNG-019 [PC/PD/P1] caracteriza cantidades no válidas sin aprobarlas", () => {
    const selectPrizeQuantity = (quantity: number) =>
      randomEngine.selectWinners({
        seed: SEED_S1,
        participants: participantsFixture(),
        prizes: [{ id: "invalid-quantity", quantity }],
      });

    expect(selectPrizeQuantity(0)).toEqual([]);
    expect(selectPrizeQuantity(-1)).toHaveLength(4);
    expect(selectPrizeQuantity(1.5)).toHaveLength(1);
    expect(
      randomEngine.selectWinners({
        seed: SEED_S1,
        participants: participantsFixture(),
        prizes: [],
        fallbackWinnersCount: -1,
      }),
    ).toHaveLength(4);
  });

  it("I1-RNG-020 [PC/PD/P1] caracteriza IDs duplicados como ganadores repetidos", () => {
    const duplicateIdParticipants = [
      { id: "duplicate", identifier: "D001", fullName: "Duplicate One" },
      { id: "duplicate", identifier: "D002", fullName: "Duplicate Two" },
    ];
    const winners = randomEngine.selectWinners({
      seed: SEED_S1,
      participants: duplicateIdParticipants,
      prizes: [],
      fallbackWinnersCount: 2,
    });

    expect(winners.map(({ participantId }) => participantId)).toEqual(["duplicate", "duplicate"]);
  });
});

describe("SHA-256 integrado al motor", () => {
  it("mantiene la misma función SHA-256 pública usada por el motor", () => {
    expect(sha256(SEED_S1)).toBe(independentSha256(SEED_S1));
  });
});
