import type { Request } from "express";
import { beforeEach, describe, expect, it, jest } from "@jest/globals";

jest.mock("../../../../src/infrastructure/security/jwt.service", () => ({
  jwtService: {
    signAccessToken: jest.fn(),
    verifyAccessToken: jest.fn(),
  },
}));

import { jwtService } from "../../../../src/infrastructure/security/jwt.service";
import {
  authenticate,
  authorize,
} from "../../../../src/shared/middlewares/auth.middleware";
import {
  ForbiddenException,
  HttpException,
  UnauthorizedException,
} from "../../../../src/shared/exceptions/http.exception";
import { UserRole } from "../../../../src/shared/enums/domain.enums";
import { expressMocks } from "../../../helpers/express-mocks";
import {
  I1B_ACCESS_TOKEN_CLAIMS,
  I1B_AUTH_USER,
} from "../../fixtures/security.fixture";

const verifyAccessTokenMock = jest.mocked(jwtService.verifyAccessToken);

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

const requestWithUser = (role: (typeof UserRole)[keyof typeof UserRole]): Request =>
  ({
    authUser: { ...I1B_AUTH_USER, role },
  }) as Request;

describe("authenticate", () => {
  beforeEach(() => {
    verifyAccessTokenMock.mockReset();
  });

  it("I1-MID-003.a [PA/P1] rechaza Authorization ausente", () => {
    const next = jest.fn();
    const mocks = expressMocks(next);
    mocks.req.headers = {};

    const error = captureHttpException(() =>
      authenticate(mocks.req, mocks.res, mocks.next),
    );

    expect(error).toBeInstanceOf(UnauthorizedException);
    expect(error).toMatchObject({
      statusCode: 401,
      code: "UNAUTHORIZED",
      message: "Token JWT no enviado",
    });
    expect(verifyAccessTokenMock).not.toHaveBeenCalled();
    expect(next).not.toHaveBeenCalled();
  });

  it("I1-MID-003.b [PA/P1] rechaza un esquema diferente de Bearer", () => {
    const next = jest.fn();
    const mocks = expressMocks(next);
    mocks.req.headers = { authorization: "Basic synthetic-credentials" };

    const error = captureHttpException(() =>
      authenticate(mocks.req, mocks.res, mocks.next),
    );

    expect(error).toMatchObject({
      statusCode: 401,
      code: "UNAUTHORIZED",
      message: "Token JWT no enviado",
    });
    expect(verifyAccessTokenMock).not.toHaveBeenCalled();
    expect(next).not.toHaveBeenCalled();
  });

  it("I1-MID-003.c [PA/P1] rechaza Bearer sin token efectivo", () => {
    const next = jest.fn();
    const mocks = expressMocks(next);
    mocks.req.headers = { authorization: "Bearer     " };

    const error = captureHttpException(() =>
      authenticate(mocks.req, mocks.res, mocks.next),
    );

    expect(error).toMatchObject({
      statusCode: 401,
      code: "UNAUTHORIZED",
      message: "Token JWT vacío",
    });
    expect(verifyAccessTokenMock).not.toHaveBeenCalled();
    expect(next).not.toHaveBeenCalled();
  });

  it("I1-MID-003.d [PA/P1] adapta exactamente los claims y llama next una vez", () => {
    verifyAccessTokenMock.mockReturnValue({ ...I1B_ACCESS_TOKEN_CLAIMS });
    const next = jest.fn();
    const mocks = expressMocks(next);
    mocks.req.headers = { authorization: "Bearer   synthetic.jwt.token   " };

    authenticate(mocks.req, mocks.res, mocks.next);

    expect(verifyAccessTokenMock).toHaveBeenCalledTimes(1);
    expect(verifyAccessTokenMock).toHaveBeenCalledWith("synthetic.jwt.token");
    expect(mocks.req.authUser).toEqual(I1B_AUTH_USER);
    expect(next).toHaveBeenCalledTimes(1);
    expect(next).toHaveBeenCalledWith();
  });

  it("I1-MID-003.e [PA/P1] normaliza errores del verificador como 401", () => {
    verifyAccessTokenMock.mockImplementation(() => {
      throw new Error("synthetic verification failure");
    });
    const next = jest.fn();
    const mocks = expressMocks(next);
    mocks.req.headers = { authorization: "Bearer synthetic.jwt.token" };

    const error = captureHttpException(() =>
      authenticate(mocks.req, mocks.res, mocks.next),
    );

    expect(error).toMatchObject({
      statusCode: 401,
      code: "UNAUTHORIZED",
      message: "Token JWT inválido o expirado",
    });
    expect(verifyAccessTokenMock).toHaveBeenCalledTimes(1);
    expect(next).not.toHaveBeenCalled();
  });
});

describe("authorize", () => {
  it("I1-MID-001.a [PA/P1] rechaza cuando no existe authUser", () => {
    const next = jest.fn();
    const mocks = expressMocks(next);

    const error = captureHttpException(() =>
      authorize(UserRole.ADMIN)(mocks.req, mocks.res, mocks.next),
    );

    expect(error).toBeInstanceOf(UnauthorizedException);
    expect(error).toMatchObject({ statusCode: 401, code: "UNAUTHORIZED" });
    expect(next).not.toHaveBeenCalled();
  });

  it("I1-MID-001.b [PA/P1] rechaza USER en una operación ADMIN", () => {
    const next = jest.fn();
    const mocks = expressMocks(next);
    mocks.req = requestWithUser(UserRole.USER);

    const error = captureHttpException(() =>
      authorize(UserRole.ADMIN)(mocks.req, mocks.res, mocks.next),
    );

    expect(error).toBeInstanceOf(ForbiddenException);
    expect(error).toMatchObject({ statusCode: 403, code: "FORBIDDEN" });
    expect(next).not.toHaveBeenCalled();
  });

  it("I1-MID-001.c [PA/P1] rechaza PREMIUM en una operación ADMIN", () => {
    const next = jest.fn();
    const mocks = expressMocks(next);
    mocks.req = requestWithUser(UserRole.PREMIUM);

    const error = captureHttpException(() =>
      authorize(UserRole.ADMIN)(mocks.req, mocks.res, mocks.next),
    );

    expect(error).toBeInstanceOf(ForbiddenException);
    expect(error).toMatchObject({ statusCode: 403, code: "FORBIDDEN" });
    expect(next).not.toHaveBeenCalled();
  });

  it("I1-MID-001.d [PA/P1] autoriza el rol USER", () => {
    const next = jest.fn();
    const mocks = expressMocks(next);
    mocks.req = requestWithUser(UserRole.USER);

    authorize(UserRole.USER)(mocks.req, mocks.res, mocks.next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(next).toHaveBeenCalledWith();
  });

  it("I1-MID-001.e [PA/P1] autoriza PREMIUM entre varios roles admitidos", () => {
    const next = jest.fn();
    const mocks = expressMocks(next);
    mocks.req = requestWithUser(UserRole.PREMIUM);

    authorize(UserRole.USER, UserRole.PREMIUM)(
      mocks.req,
      mocks.res,
      mocks.next,
    );

    expect(next).toHaveBeenCalledTimes(1);
    expect(next).toHaveBeenCalledWith();
  });

  it("I1-MID-001.f [PA/P1] autoriza el rol ADMIN", () => {
    const next = jest.fn();
    const mocks = expressMocks(next);
    mocks.req = requestWithUser(UserRole.ADMIN);

    authorize(UserRole.ADMIN)(mocks.req, mocks.res, mocks.next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(next).toHaveBeenCalledWith();
  });
});
