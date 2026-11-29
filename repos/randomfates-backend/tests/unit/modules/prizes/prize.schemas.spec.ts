import { describe, expect, it } from "@jest/globals";
import {
  createPrizeSchema,
  listPrizesQuerySchema,
} from "../../../../src/modules/prizes/validators/prize.schemas";
import { textOfLength } from "../../../fixtures/validator.fixtures";

describe("validadores Prizes", () => {
  it("I1-VAL-PRI-001 [PA/P0] limpia textos y aplica quantity 1 por defecto", () => {
    expect(createPrizeSchema.parse({ name: "  Prize  ", description: "  Synthetic  " })).toEqual({
      name: "Prize",
      description: "Synthetic",
      quantity: 1,
    });
    expect(createPrizeSchema.safeParse({ name: "x" }).success).toBe(false);
    expect(createPrizeSchema.safeParse({ name: textOfLength(2) }).success).toBe(true);
    expect(createPrizeSchema.safeParse({ name: textOfLength(150) }).success).toBe(true);
    expect(createPrizeSchema.safeParse({ name: textOfLength(151) }).success).toBe(false);
    expect(
      createPrizeSchema.safeParse({ name: "Prize", description: textOfLength(1000) }).success,
    ).toBe(true);
    expect(
      createPrizeSchema.safeParse({ name: "Prize", description: textOfLength(1001) }).success,
    ).toBe(false);
  });

  it("I1-VAL-PRI-001 [PA/P0] restringe quantity a enteros 1..100", () => {
    expect(createPrizeSchema.safeParse({ name: "Prize", quantity: 0 }).success).toBe(false);
    expect(createPrizeSchema.safeParse({ name: "Prize", quantity: 1 }).success).toBe(true);
    expect(createPrizeSchema.safeParse({ name: "Prize", quantity: 100 }).success).toBe(true);
    expect(createPrizeSchema.safeParse({ name: "Prize", quantity: 101 }).success).toBe(false);
    expect(createPrizeSchema.safeParse({ name: "Prize", quantity: 1.5 }).success).toBe(false);
    expect(createPrizeSchema.safeParse({ name: "Prize", quantity: "1" }).success).toBe(false);
  });

  it("I1-VAL-PRI-001 [PA/P0] aplica y limita paginación", () => {
    expect(listPrizesQuerySchema.parse({})).toEqual({ page: 1, limit: 50 });
    expect(listPrizesQuerySchema.parse({ page: "2", limit: "100" })).toEqual({
      page: 2,
      limit: 100,
    });
    expect(listPrizesQuerySchema.safeParse({ page: 0 }).success).toBe(false);
    expect(listPrizesQuerySchema.safeParse({ limit: 101 }).success).toBe(false);
  });
});
