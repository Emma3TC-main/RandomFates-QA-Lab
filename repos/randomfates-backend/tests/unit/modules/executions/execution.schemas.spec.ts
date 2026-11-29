import { describe, expect, it } from "@jest/globals";
import {
  executeRaffleSchema,
  listExecutionsQuerySchema,
} from "../../../../src/modules/executions/validators/execution.schemas";

describe("validadores Executions", () => {
  it("I1-VAL-EXE-001 [PA/P0] aplica force false y exige boolean", () => {
    expect(executeRaffleSchema.parse({})).toEqual({ force: false });
    expect(executeRaffleSchema.parse({ force: true })).toEqual({ force: true });
    expect(executeRaffleSchema.safeParse({ force: "true" }).success).toBe(false);
  });

  it("I1-VAL-EXE-001 [PA/P0] coerciona paginación y restringe límites", () => {
    expect(listExecutionsQuerySchema.parse({})).toEqual({ page: 1, limit: 20 });
    expect(listExecutionsQuerySchema.parse({ page: "2", limit: "100" })).toEqual({
      page: 2,
      limit: 100,
    });
    expect(listExecutionsQuerySchema.safeParse({ page: 0 }).success).toBe(false);
    expect(listExecutionsQuerySchema.safeParse({ limit: 0 }).success).toBe(false);
    expect(listExecutionsQuerySchema.safeParse({ limit: 1 }).success).toBe(true);
    expect(listExecutionsQuerySchema.safeParse({ limit: 101 }).success).toBe(false);
    expect(listExecutionsQuerySchema.safeParse({ page: 1.5 }).success).toBe(false);
  });
});
