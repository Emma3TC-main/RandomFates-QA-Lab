import { describe, expect, it } from "@jest/globals";
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  HttpException,
  NotFoundException,
  UnauthorizedException,
} from "../../../src/shared/exceptions/http.exception";

describe("excepciones HTTP", () => {
  it("I1-EXC-001 [PA/P1] construye las seis clases con su contrato", () => {
    const details = { synthetic: true };
    const cases = [
      [new HttpException(418, "teapot", "TEAPOT", details), 418, "TEAPOT", "teapot", details],
      [new BadRequestException("bad", details), 400, "BAD_REQUEST", "bad", details],
      [new UnauthorizedException(), 401, "UNAUTHORIZED", "No autenticado", undefined],
      [new ForbiddenException(), 403, "FORBIDDEN", "No autorizado", undefined],
      [new NotFoundException(), 404, "NOT_FOUND", "Recurso no encontrado", undefined],
      [new ConflictException("conflict", details), 409, "CONFLICT", "conflict", details],
    ] as const;

    for (const [error, statusCode, code, message, expectedDetails] of cases) {
      expect(error).toBeInstanceOf(Error);
      expect(error).toBeInstanceOf(HttpException);
      expect(error).toMatchObject({ statusCode, code, message, details: expectedDetails });
    }
  });
});
