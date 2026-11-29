import { afterAll, beforeAll, beforeEach, describe, expect, jest, test } from "@jest/globals";
import request from "supertest";
import app from "../../../src/app";
import { prisma } from "../../../src/infrastructure/prisma/prisma.client";
import { hashOtp } from "../../../src/shared/utils/otp";
import {
  assertI2DatabaseIdentity,
  cleanI2Database,
  syntheticEmail,
  syntheticPassword,
} from "../helpers/database";

describe("I2 integration: health, errors and authentication", () => {
  beforeAll(async () => {
    await assertI2DatabaseIdentity();
  });

  beforeEach(async () => {
    await cleanI2Database();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  test("I2-HEALTH-001 returns process and database health", async () => {
    const processHealth = await request(app).get("/v1/health");
    const databaseHealth = await request(app).get("/v1/health/db");

    expect(processHealth.status).toBe(200);
    expect(processHealth.body.data.status).toBe("ok");
    expect(databaseHealth.status).toBe(200);
    expect(databaseHealth.body.data.database).toBe("ok");
  });

  test("I2-API-001 returns the documented not-found envelope", async () => {
    const response = await request(app).get("/v1/route-that-does-not-exist");

    expect(response.status).toBe(404);
    expect(response.body).toMatchObject({
      success: false,
      error: { code: "ROUTE_NOT_FOUND" },
    });
  });

  test("I2-AUTH-001 registers, persists a session and exposes /me", async () => {
    const email = syntheticEmail("register");
    const password = syntheticPassword();
    const registration = await request(app)
      .post("/v1/auth/register")
      .send({ email, password });

    expect(registration.status).toBe(201);
    expect(registration.body.data.user.email).toBe(email);
    expect(registration.body.data.tokens.accessToken).toEqual(expect.any(String));
    expect(await prisma.session.count()).toBe(1);

    const me = await request(app)
      .get("/v1/auth/me")
      .set("Authorization", `Bearer ${registration.body.data.tokens.accessToken}`);

    expect(me.status).toBe(200);
    expect(me.body.data.email).toBe(email);
  });

  test("I2-AUTH-002 rejects duplicate registration and invalid payloads", async () => {
    const email = syntheticEmail("duplicate");
    const password = syntheticPassword();
    expect(
      (await request(app).post("/v1/auth/register").send({ email, password }))
        .status,
    ).toBe(201);

    const duplicate = await request(app)
      .post("/v1/auth/register")
      .send({ email, password });
    const invalid = await request(app)
      .post("/v1/auth/register")
      .send({ email: "not-an-email", password: "short" });

    expect(duplicate.status).toBe(409);
    expect(duplicate.body.error.code).toBe("CONFLICT");
    expect(invalid.status).toBe(400);
    expect(invalid.body.error.code).toBe("VALIDATION_ERROR");
  });

  test("I2-AUTH-003 completes OTP, consumes it and issues MFA tokens", async () => {
    const email = syntheticEmail("otp");
    const password = syntheticPassword();
    await request(app).post("/v1/auth/register").send({ email, password });

    const info = jest.spyOn(console, "info").mockImplementation(() => undefined);
    const login = await request(app)
      .post("/v1/auth/login")
      .send({ email, password });
    info.mockRestore();

    expect(login.status).toBe(200);
    expect(login.body.data.requiresOtp).toBe(true);
    const challengeToken = login.body.data.challengeToken as string;
    const syntheticOtp = "314159";
    await prisma.authOtpChallenge.update({
      where: { challengeToken },
      data: { otpHash: hashOtp(syntheticOtp, challengeToken) },
    });

    const verified = await request(app)
      .post("/v1/auth/otp/verify")
      .send({ challengeToken, otp: syntheticOtp });
    const reused = await request(app)
      .post("/v1/auth/otp/verify")
      .send({ challengeToken, otp: syntheticOtp });

    expect(verified.status).toBe(200);
    expect(verified.body.data.tokens.accessToken).toEqual(expect.any(String));
    expect(reused.status).toBe(401);
    expect(reused.body.error.code).toBe("UNAUTHORIZED");
  });

  test("I2-AUTH-004 rotates refresh tokens and rejects the old token", async () => {
    const registration = await request(app)
      .post("/v1/auth/register")
      .send({
        email: syntheticEmail("refresh"),
        password: syntheticPassword(),
      });
    const refreshToken = registration.body.data.tokens.refreshToken as string;

    const rotated = await request(app)
      .post("/v1/auth/refresh")
      .send({ refreshToken });
    const replay = await request(app)
      .post("/v1/auth/refresh")
      .send({ refreshToken });

    expect(rotated.status).toBe(200);
    expect(rotated.body.data.tokens.refreshToken).not.toBe(refreshToken);
    expect(replay.status).toBe(401);
  });

  test("I2-AUTH-005 rejects absent and invalid access tokens", async () => {
    const absent = await request(app).get("/v1/auth/me");
    const invalid = await request(app)
      .get("/v1/auth/me")
      .set("Authorization", "Bearer synthetic-invalid-token");

    expect(absent.status).toBe(401);
    expect(invalid.status).toBe(401);
  });
});

