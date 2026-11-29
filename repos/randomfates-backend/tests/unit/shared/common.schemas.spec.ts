import { describe, expect, it } from "@jest/globals";
import { idParamSchema } from "../../../src/shared/validators/common.schemas";
import { VALID_UUID } from "../../fixtures/validator.fixtures";

describe("validador común", () => {
  it("I1-VAL-COM-001 [PA/P1] acepta solo un objeto con UUID válido", () => {
    expect(idParamSchema.parse({ id: VALID_UUID })).toEqual({ id: VALID_UUID });
    expect(idParamSchema.safeParse({ id: "not-a-uuid" }).success).toBe(false);
    expect(idParamSchema.safeParse({ id: 123 }).success).toBe(false);
    expect(idParamSchema.safeParse({}).success).toBe(false);
  });
});
