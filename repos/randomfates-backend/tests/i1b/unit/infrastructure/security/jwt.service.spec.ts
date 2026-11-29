import jwt, {
  JsonWebTokenError,
  type JwtPayload,
  TokenExpiredError,
} from "jsonwebtoken";
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  jest,
} from "@jest/globals";
import {
  I1B_ACCESS_TOKEN_CLAIMS,
  I1B_ALTERNATIVE_TEST_SECRET,
  I1B_FIXED_NOW,
  I1B_TEST_SECRET,
} from "../../../fixtures/security.fixture";
import { jwtService } from "../../../../../src/infrastructure/security/jwt.service";

const FIFTEEN_MINUTES_SECONDS = 15 * 60;

describe("servicio JWT aislado con configuración sintética", () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(I1B_FIXED_NOW);
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it("I1-JWT-001.a [PA/P1] conserva claims completos y TTL configurado", () => {
    const token = jwtService.signAccessToken({ ...I1B_ACCESS_TOKEN_CLAIMS });
    const verified = jwtService.verifyAccessToken(token);
    const decoded = jwt.decode(token) as JwtPayload;
    const expectedIssuedAt = Math.floor(I1B_FIXED_NOW.getTime() / 1000);

    expect(verified).toMatchObject(I1B_ACCESS_TOKEN_CLAIMS);
    expect(decoded.iat).toBe(expectedIssuedAt);
    expect(decoded.exp).toBe(expectedIssuedAt + FIFTEEN_MINUTES_SECONDS);
    expect(decoded.exp! - decoded.iat!).toBe(FIFTEEN_MINUTES_SECONDS);
  });

  it("I1-JWT-001.b [PA/P1] admite claims válidos sin MFA opcional", () => {
    const { mfaVerifiedAt: _omitted, ...claimsWithoutMfa } =
      I1B_ACCESS_TOKEN_CLAIMS;
    const token = jwtService.signAccessToken(claimsWithoutMfa);

    expect(jwtService.verifyAccessToken(token)).toMatchObject(claimsWithoutMfa);
    expect(jwtService.verifyAccessToken(token)).not.toHaveProperty(
      "mfaVerifiedAt",
    );
  });

  it("I1-JWT-002.a [PA/P1] rechaza una firma manipulada", () => {
    const token = jwtService.signAccessToken({ ...I1B_ACCESS_TOKEN_CLAIMS });
    const parts = token.split(".");
    const signature = parts[2];
    parts[2] = `${signature.startsWith("a") ? "b" : "a"}${signature.slice(1)}`;

    expect(() => jwtService.verifyAccessToken(parts.join("."))).toThrow(
      JsonWebTokenError,
    );
  });

  it("I1-JWT-002.b [PA/P1] rechaza un token firmado con otro secreto", () => {
    const token = jwt.sign(
      { ...I1B_ACCESS_TOKEN_CLAIMS },
      I1B_ALTERNATIVE_TEST_SECRET,
      { expiresIn: "15m" },
    );

    expect(() => jwtService.verifyAccessToken(token)).toThrow(
      JsonWebTokenError,
    );
  });

  it("I1-JWT-002.c [PA/P1] rechaza un token después de su expiración", () => {
    const token = jwtService.signAccessToken({ ...I1B_ACCESS_TOKEN_CLAIMS });
    jest.setSystemTime(
      new Date(I1B_FIXED_NOW.getTime() + FIFTEEN_MINUTES_SECONDS * 1000 + 1),
    );

    expect(() => jwtService.verifyAccessToken(token)).toThrow(TokenExpiredError);
  });

  it("I1-JWT-002.d [PA/P1] rechaza una cadena malformada", () => {
    expect(() =>
      jwtService.verifyAccessToken("not-a-jwt-public-test-value"),
    ).toThrow(JsonWebTokenError);
  });

  it("I1-JWT-003 [PC/PD/P1] caracteriza un JWT válido sin claims obligatorios", () => {
    const token = jwt.sign({ synthetic: true }, I1B_TEST_SECRET, {
      expiresIn: "15m",
    });
    const verified = jwtService.verifyAccessToken(token);
    const runtimePayload = verified as unknown as Record<string, unknown>;

    expect(runtimePayload.synthetic).toBe(true);
    expect(verified.sub).toBeUndefined();
    expect(verified.email).toBeUndefined();
    expect(verified.role).toBeUndefined();
    expect(verified.subscriptionStatus).toBeUndefined();
  });
});
