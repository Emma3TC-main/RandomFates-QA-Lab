import { describe, expect, it } from "@jest/globals";
import { errorResponse, successResponse } from "../../../src/shared/dto/api-response";

describe("DTO de respuesta API", () => {
  it("I1-DTO-001 [PA/P2] conserva contrato exacto con y sin meta", () => {
    expect(successResponse("ok", { id: "synthetic" })).toEqual({
      success: true,
      message: "ok",
      data: { id: "synthetic" },
    });
    expect(successResponse("ok", [], { page: 1 })).toEqual({
      success: true,
      message: "ok",
      data: [],
      meta: { page: 1 },
    });
  });

  it("I1-DTO-002 [PM/P2] incluye details truthy y caracteriza falsy omitidos", () => {
    expect(errorResponse("bad", "BAD", { field: "email" }).error.details).toEqual({
      field: "email",
    });
    expect(errorResponse("bad", "BAD", ["one"]).error.details).toEqual(["one"]);

    for (const details of [0, false, "", null]) {
      expect(errorResponse("bad", "BAD", details).error).toEqual({ code: "BAD" });
    }
  });
});
