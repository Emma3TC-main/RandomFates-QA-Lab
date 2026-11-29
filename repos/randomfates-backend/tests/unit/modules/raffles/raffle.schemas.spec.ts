import { describe, expect, it } from "@jest/globals";
import {
  createRaffleSchema,
  listRafflesQuerySchema,
  raffleConfigurationSchema,
  updateRaffleSchema,
} from "../../../../src/modules/raffles/validators/raffle.schemas";
import { RaffleState, RaffleType } from "../../../../src/shared/enums/domain.enums";
import { textOfLength } from "../../../fixtures/validator.fixtures";

describe("validadores Raffles", () => {
  it("I1-VAL-RAF-001 [PM/P1] aplica defaults, límites y passthrough actual", () => {
    expect(raffleConfigurationSchema.parse({ winnersCount: 1 })).toEqual({
      winnersCount: 1,
      allowDuplicates: false,
    });
    expect(
      raffleConfigurationSchema.parse({
        winnersCount: 100,
        allowDuplicates: true,
        animation: " spin ",
        rules: [" rule one "],
        currentUnknownKey: "preserved",
      }),
    ).toEqual({
      winnersCount: 100,
      allowDuplicates: true,
      animation: "spin",
      rules: ["rule one"],
      currentUnknownKey: "preserved",
    });
    expect(raffleConfigurationSchema.safeParse({ winnersCount: 0 }).success).toBe(false);
    expect(raffleConfigurationSchema.safeParse({ winnersCount: 101 }).success).toBe(false);
  });

  it("I1-VAL-RAF-001 [PM/PC/P1] caracteriza defaults anidados y enums válidos", () => {
    expect(createRaffleSchema.parse({ title: "  Test Raffle  " })).toEqual({
      title: "Test Raffle",
      type: RaffleType.ROULETTE,
      configuration: {},
      isPublic: false,
    });
    expect(createRaffleSchema.parse({ title: "Test Raffle", configuration: {} }).configuration).toEqual({
      allowDuplicates: false,
    });
    for (const type of [RaffleType.ROULETTE, RaffleType.SLOT, RaffleType.RANDOM_PICKER]) {
      expect(createRaffleSchema.safeParse({ title: "Test Raffle", type }).success).toBe(true);
    }
    expect(createRaffleSchema.safeParse({ title: "xx" }).success).toBe(false);
    expect(createRaffleSchema.safeParse({ title: textOfLength(3) }).success).toBe(true);
    expect(createRaffleSchema.safeParse({ title: textOfLength(150) }).success).toBe(true);
    expect(createRaffleSchema.safeParse({ title: textOfLength(151) }).success).toBe(false);
    expect(createRaffleSchema.safeParse({ title: "Test", type: "OTHER" }).success).toBe(false);
  });

  it("I1-VAL-RAF-001 [PM/PC/P1] caracteriza defaults conservados por update parcial", () => {
    const currentDefaults = {
      type: RaffleType.ROULETTE,
      configuration: {},
      isPublic: false,
    };

    expect(updateRaffleSchema.parse({})).toEqual(currentDefaults);
    expect(updateRaffleSchema.parse({ title: "  New title  " })).toEqual({
      ...currentDefaults,
      title: "New title",
    });
    expect(updateRaffleSchema.safeParse({ isPublic: "yes" }).success).toBe(false);
  });

  it("I1-VAL-RAF-001 [PM/P1] coerciona query y restringe estados", () => {
    expect(listRafflesQuerySchema.parse({})).toEqual({ page: 1, limit: 20 });
    for (const state of Object.values(RaffleState)) {
      expect(listRafflesQuerySchema.safeParse({ state }).success).toBe(true);
    }
    expect(listRafflesQuerySchema.safeParse({ state: "UNKNOWN" }).success).toBe(false);
    expect(listRafflesQuerySchema.parse({ page: "2", limit: "100" })).toMatchObject({
      page: 2,
      limit: 100,
    });
    expect(listRafflesQuerySchema.safeParse({ page: 0 }).success).toBe(false);
    expect(listRafflesQuerySchema.safeParse({ limit: 101 }).success).toBe(false);
  });
});
