import crypto from "crypto";
import { sha256 } from "../../../shared/utils/tokens";

type Candidate = {
  id: string;
  identifier: string;
  fullName: string;
};

type Prize = {
  id: string;
  quantity: number;
};

export type WinnerSelection = {
  participantId: string;
  prizeId: string | null;
  position: number;
  selectionProof: string;
};

export const RANDOM_ENGINE_VERSION = "UNIFORM_CRYPTO_SHUFFLE_V2";

const canonicalParticipant = (candidate: Candidate) => ({
  id: candidate.id,
  identifier: candidate.identifier,
  fullName: candidate.fullName,
});

const createDeterministicRandomInt = (seed: string) => {
  let counter = 0;
  const max48 = 2n ** 48n;

  const next48 = (): bigint => {
    const digest = crypto
      .createHmac("sha256", seed)
      .update(`${RANDOM_ENGINE_VERSION}:${counter++}`)
      .digest();

    return BigInt(`0x${digest.subarray(0, 6).toString("hex")}`);
  };

  return (exclusiveMax: number): number => {
    if (!Number.isInteger(exclusiveMax) || exclusiveMax <= 0) {
      throw new Error("exclusiveMax debe ser un entero positivo");
    }

    const max = BigInt(exclusiveMax);
    const limit = max48 - (max48 % max);

    let value = next48();
    while (value >= limit) value = next48();
    return Number(value % max);
  };
};

const fisherYates = (seed: string, participants: Candidate[]) => {
  const randomInt = createDeterministicRandomInt(seed);
  const shuffled = [...participants]
    .map(canonicalParticipant)
    .sort((a, b) => a.id.localeCompare(b.id));

  for (let i = shuffled.length - 1; i > 0; i -= 1) {
    const j = randomInt(i + 1);
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  return shuffled;
};

const winnerProof = (params: {
  seedHash: string;
  participantId: string;
  position: number;
  prizeId: string | null;
}) => {
  return sha256(
    JSON.stringify({
      algorithm: RANDOM_ENGINE_VERSION,
      seedHash: params.seedHash,
      participantId: params.participantId,
      prizeId: params.prizeId,
      position: params.position,
    }),
  );
};

export const randomEngine = {
  generateSeed(): { seed: string; seedHash: string } {
    const seed = crypto.randomBytes(32).toString("hex");
    return { seed, seedHash: sha256(seed) };
  },

  selectWinners(params: {
    seed: string;
    seedHash?: string;
    participants: Candidate[];
    prizes: Prize[];
    fallbackWinnersCount?: number;
    excludedParticipantIds?: string[];
  }): WinnerSelection[] {
    const winnersNeeded =
      params.prizes.length > 0
        ? params.prizes.reduce((sum, prize) => sum + prize.quantity, 0)
        : (params.fallbackWinnersCount ?? 1);

    const excluded = new Set(params.excludedParticipantIds ?? []);
    const eligible = params.participants.filter(
      (participant) => !excluded.has(participant.id),
    );
    const pool =
      eligible.length >= Math.min(winnersNeeded, params.participants.length)
        ? eligible
        : params.participants;

    const shuffled = fisherYates(params.seed, pool);
    const winners = shuffled.slice(0, Math.min(winnersNeeded, shuffled.length));
    const prizeSlots = params.prizes.flatMap((prize) =>
      Array.from({ length: prize.quantity }, () => ({ prizeId: prize.id })),
    );
    const seedHash = params.seedHash ?? sha256(params.seed);

    return winners.map((participant, index) => {
      const prizeId = prizeSlots[index]?.prizeId ?? null;
      const position = index + 1;
      return {
        participantId: participant.id,
        prizeId,
        position,
        selectionProof: winnerProof({
          seedHash,
          participantId: participant.id,
          prizeId,
          position,
        }),
      };
    });
  },

  buildVerificationHash(params: {
    seedHash: string;
    raffleId: string;
    executionId: string;
    participantIds: string[];
    winners: WinnerSelection[];
    algorithm?: string;
    limitations?: string[];
  }): string {
    return sha256(
      JSON.stringify({
        algorithm: params.algorithm ?? RANDOM_ENGINE_VERSION,
        seedHash: params.seedHash,
        raffleId: params.raffleId,
        executionId: params.executionId,
        participantIds: [...params.participantIds].sort(),
        winners: params.winners.map((winner) => ({
          participantId: winner.participantId,
          prizeId: winner.prizeId,
          position: winner.position,
          selectionProof: winner.selectionProof,
        })),
        limitations: params.limitations ?? [
          "El hash prueba integridad del snapshot, semilla y ganadores persistidos; no revela la semilla secreta original.",
          "En espacios muestrales pequeños pueden ocurrir repeticiones legítimas entre ejecuciones independientes.",
        ],
      }),
    );
  },
};
