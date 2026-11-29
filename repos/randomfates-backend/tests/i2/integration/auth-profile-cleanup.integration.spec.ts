import { randomBytes } from "crypto";
import bcrypt from "bcrypt";
import { afterAll, beforeAll, beforeEach, describe, expect, jest, test } from "@jest/globals";
import request from "supertest";
import app from "../../../src/app";
import { prisma } from "../../../src/infrastructure/prisma/prisma.client";
import { otpCleanupService } from "../../../src/modules/auth/services/otp-cleanup.service";
import { hashOtp } from "../../../src/shared/utils/otp";
import { sha256 } from "../../../src/shared/utils/tokens";
import {
  accessTokenFor,
  assertI2DatabaseIdentity,
  cleanI2Database,
  createSyntheticUser,
  syntheticEmail,
  syntheticPassword,
} from "../helpers/database";

describe("I2 remediation: sessions, OTP lifecycle, profile and cleanup", () => {
  beforeAll(async () => {
    await assertI2DatabaseIdentity();
  });

  beforeEach(async () => {
    await cleanI2Database();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  test("I2-AUTH-006 logout revokes one selected session or all active sessions", async () => {
    const fixture = await createSyntheticUser({ purpose: "logout" });
    const accessToken = accessTokenFor(fixture.user);
    const selectedRefresh = randomBytes(32).toString("base64url");
    const otherRefresh = randomBytes(32).toString("base64url");
    const expiresAt = new Date(Date.now() + 60_000);
    const [selected, other] = await Promise.all([
      prisma.session.create({ data: { userId: fixture.user.id, refreshTokenHash: sha256(selectedRefresh), expiresAt } }),
      prisma.session.create({ data: { userId: fixture.user.id, refreshTokenHash: sha256(otherRefresh), expiresAt } }),
    ]);

    const one = await request(app)
      .post("/v1/auth/logout")
      .set("Authorization", `Bearer ${accessToken}`)
      .send({ refreshToken: selectedRefresh });
    expect(one.status).toBe(200);
    expect(one.body.data.revoked).toBe("current_session");
    expect((await prisma.session.findUnique({ where: { id: selected.id } }))?.revokedAt).not.toBeNull();
    expect((await prisma.session.findUnique({ where: { id: other.id } }))?.revokedAt).toBeNull();

    const all = await request(app)
      .post("/v1/auth/logout")
      .set("Authorization", `Bearer ${accessToken}`)
      .send({});
    expect(all.status).toBe(200);
    expect(all.body.data.revoked).toBe("all_sessions");
    expect((await prisma.session.findUnique({ where: { id: other.id } }))?.revokedAt).not.toBeNull();
  });

  test("I2-AUTH-007 resends by rotation and rejects expired or max-attempt OTP challenges", async () => {
    const fixture = await createSyntheticUser({ purpose: "otp-lifecycle" });
    const info = jest.spyOn(console, "info").mockImplementation(() => undefined);
    const login = await request(app).post("/v1/auth/login").send({
      email: fixture.user.email,
      password: fixture.password,
    });
    expect(login.status).toBe(200);
    const oldToken = login.body.data.challengeToken as string;

    const resent = await request(app).post("/v1/auth/otp/resend").send({ challengeToken: oldToken });
    expect(resent.status).toBe(200);
    const newToken = resent.body.data.challengeToken as string;
    expect(newToken).not.toBe(oldToken);
    expect((await prisma.authOtpChallenge.findUnique({ where: { challengeToken: oldToken } }))?.consumedAt).not.toBeNull();

    await prisma.authOtpChallenge.update({ where: { challengeToken: newToken }, data: { expiresAt: new Date(Date.now() - 1_000) } });
    const expired = await request(app).post("/v1/auth/otp/verify").send({ challengeToken: newToken, otp: "123456" });
    expect(expired.status).toBe(401);

    const blockedToken = randomBytes(32).toString("hex");
    const correctOtp = "654321";
    const blocked = await prisma.authOtpChallenge.create({
      data: {
        userId: fixture.user.id,
        challengeToken: blockedToken,
        otpHash: hashOtp(correctOtp, blockedToken),
        attempts: 5,
        maxAttempts: 5,
        expiresAt: new Date(Date.now() + 60_000),
      },
    });
    const maxAttempts = await request(app).post("/v1/auth/otp/verify").send({ challengeToken: blockedToken, otp: correctOtp });
    expect(maxAttempts.status).toBe(401);
    expect((await prisma.authOtpChallenge.findUnique({ where: { id: blocked.id } }))?.attempts).toBe(5);
    expect(await prisma.session.count()).toBe(0);
    info.mockRestore();
  });

  test("I2-USER-001 updates the own profile and preserves conflict/password controls", async () => {
    const fixture = await createSyntheticUser({ purpose: "profile" });
    const conflict = await createSyntheticUser({ purpose: "profile-conflict" });
    const token = accessTokenFor(fixture.user);

    const duplicate = await request(app)
      .patch("/v1/users/me")
      .set("Authorization", `Bearer ${token}`)
      .send({ email: conflict.user.email });
    expect(duplicate.status).toBe(409);

    const wrongPassword = await request(app)
      .patch("/v1/users/me")
      .set("Authorization", `Bearer ${token}`)
      .send({ currentPassword: syntheticPassword(), newPassword: syntheticPassword() });
    expect(wrongPassword.status).toBe(401);

    const nextEmail = syntheticEmail("profile-updated");
    const nextPassword = syntheticPassword();
    const updated = await request(app)
      .patch("/v1/users/me")
      .set("Authorization", `Bearer ${token}`)
      .send({ email: nextEmail, currentPassword: fixture.password, newPassword: nextPassword });
    expect(updated.status).toBe(200);
    expect(updated.body.data.email).toBe(nextEmail);
    const persisted = await prisma.user.findUniqueOrThrow({ where: { id: fixture.user.id } });
    expect(await bcrypt.compare(nextPassword, persisted.passwordHash)).toBe(true);
  });

  test("I2-OTP-CLEANUP-001 removes only challenges expired for more than 24 hours", async () => {
    const fixture = await createSyntheticUser({ purpose: "otp-cleanup" });
    const now = Date.now();
    const token = () => randomBytes(32).toString("hex");
    const oldToken = token();
    const recentToken = token();
    const activeToken = token();
    await prisma.authOtpChallenge.createMany({ data: [
      { userId: fixture.user.id, challengeToken: oldToken, otpHash: "old", expiresAt: new Date(now - 25 * 60 * 60 * 1000) },
      { userId: fixture.user.id, challengeToken: recentToken, otpHash: "recent", expiresAt: new Date(now - 60 * 60 * 1000) },
      { userId: fixture.user.id, challengeToken: activeToken, otpHash: "active", expiresAt: new Date(now + 60 * 60 * 1000) },
    ] });

    const deleted = await otpCleanupService.deleteOldChallenges();
    expect(deleted.count).toBe(1);
    expect(await prisma.authOtpChallenge.findUnique({ where: { challengeToken: oldToken } })).toBeNull();
    expect(await prisma.authOtpChallenge.count()).toBe(2);
  });
});
