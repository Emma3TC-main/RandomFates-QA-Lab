import type { Request } from "express";
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  jest,
} from "@jest/globals";
import { requireRecentMfa } from "../../../../src/shared/middlewares/admin-security.middleware";
import {
  ForbiddenException,
  HttpException,
  UnauthorizedException,
} from "../../../../src/shared/exceptions/http.exception";
import { expressMocks } from "../../../helpers/express-mocks";
import {
  I1B_AUTH_USER,
  I1B_FIXED_NOW,
} from "../../fixtures/security.fixture";

const FIFTEEN_MINUTES_MS = 15 * 60 * 1000;

const captureHttpException = (action: () => void): HttpException => {
  let caught: unknown;
  try {
    action();
  } catch (error) {
    caught = error;
  }
  expect(caught).toBeInstanceOf(HttpException);
  return caught as HttpException;
};

const requestWithMfa = (mfaVerifiedAt?: string): Request =>
  ({
    authUser: {
      ...I1B_AUTH_USER,
      ...(mfaVerifiedAt === undefined ? {} : { mfaVerifiedAt }),
    },
  }) as Request;

describe("requireRecentMfa", () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(I1B_FIXED_NOW);
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it("I1-MID-002.a [PA/P1] rechaza cuando no existe authUser", () => {
    const next = jest.fn();
    const mocks = expressMocks(next);

    const error = captureHttpException(() =>
      requireRecentMfa(15)(mocks.req, mocks.res, mocks.next),
    );

    expect(error).toBeInstanceOf(UnauthorizedException);
    expect(error).toMatchObject({ statusCode: 401, code: "UNAUTHORIZED" });
    expect(next).not.toHaveBeenCalled();
  });

  it("I1-MID-002.b [PA/P1] rechaza cuando falta el timestamp MFA", () => {
    const next = jest.fn();
    const mocks = expressMocks(next);
    mocks.req = requestWithMfa();
    delete mocks.req.authUser!.mfaVerifiedAt;

    const error = captureHttpException(() =>
      requireRecentMfa(15)(mocks.req, mocks.res, mocks.next),
    );

    expect(error).toBeInstanceOf(ForbiddenException);
    expect(error).toMatchObject({
      statusCode: 403,
      code: "FORBIDDEN",
      message: "Se requiere verificación OTP reciente para acceso administrativo",
    });
    expect(next).not.toHaveBeenCalled();
  });

  it("I1-MID-002.c [PA/P1] rechaza un timestamp no parseable", () => {
    const next = jest.fn();
    const mocks = expressMocks(next);
    mocks.req = requestWithMfa("not-an-iso-date");

    const error = captureHttpException(() =>
      requireRecentMfa(15)(mocks.req, mocks.res, mocks.next),
    );

    expect(error).toBeInstanceOf(ForbiddenException);
    expect(error).toMatchObject({
      statusCode: 403,
      code: "FORBIDDEN",
      message: "Verificación OTP inválida",
    });
    expect(next).not.toHaveBeenCalled();
  });

  it("I1-MID-002.d.1 [PA/P1] admite MFA vigente", () => {
    const next = jest.fn();
    const mocks = expressMocks(next);
    mocks.req = requestWithMfa(
      new Date(I1B_FIXED_NOW.getTime() - 5 * 60 * 1000).toISOString(),
    );

    requireRecentMfa(15)(mocks.req, mocks.res, mocks.next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(next).toHaveBeenCalledWith();
  });

  it("I1-MID-002.d.2 [PA/PC/P1] admite el límite exacto de 15 minutos", () => {
    const next = jest.fn();
    const mocks = expressMocks(next);
    mocks.req = requestWithMfa(
      new Date(I1B_FIXED_NOW.getTime() - FIFTEEN_MINUTES_MS).toISOString(),
    );

    requireRecentMfa()(mocks.req, mocks.res, mocks.next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(next).toHaveBeenCalledWith();
  });

  it("I1-MID-002.e [PA/P1] rechaza una expiración de 15 minutos y 1 ms", () => {
    const next = jest.fn();
    const mocks = expressMocks(next);
    mocks.req = requestWithMfa(
      new Date(
        I1B_FIXED_NOW.getTime() - FIFTEEN_MINUTES_MS - 1,
      ).toISOString(),
    );

    const error = captureHttpException(() =>
      requireRecentMfa(15)(mocks.req, mocks.res, mocks.next),
    );

    expect(error).toBeInstanceOf(ForbiddenException);
    expect(error).toMatchObject({
      statusCode: 403,
      code: "FORBIDDEN",
      message: "La verificación administrativa expiró. Vuelve a iniciar sesión",
    });
    expect(next).not.toHaveBeenCalled();
  });

  it("I1-MID-002.f [PC/PD/P1] caracteriza que un timestamp futuro es aceptado", () => {
    const next = jest.fn();
    const mocks = expressMocks(next);
    mocks.req = requestWithMfa(
      new Date(I1B_FIXED_NOW.getTime() + 60 * 1000).toISOString(),
    );

    requireRecentMfa(15)(mocks.req, mocks.res, mocks.next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(next).toHaveBeenCalledWith();
  });
});
