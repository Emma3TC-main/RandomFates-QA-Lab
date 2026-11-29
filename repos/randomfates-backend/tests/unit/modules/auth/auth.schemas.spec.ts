import { describe, expect, it } from "@jest/globals";
import {
  loginSchema,
  logoutSchema,
  refreshSchema,
  registerSchema,
  resendOtpSchema,
  verifyOtpSchema,
} from "../../../../src/modules/auth/validators/auth.schemas";
import { textOfLength } from "../../../fixtures/validator.fixtures";

describe("validadores Auth", () => {
  it("I1-VAL-AUT-001 [PA/P1] normaliza email y aplica límites de password", () => {
    expect(registerSchema.parse({ email: "TEST@EXAMPLE.COM", password: textOfLength(8) })).toEqual({
      email: "test@example.com",
      password: textOfLength(8),
    });
    expect(registerSchema.safeParse({ email: "bad", password: textOfLength(8) }).success).toBe(false);
    expect(
      registerSchema.safeParse({ email: "test@example.com", password: textOfLength(7) }).success,
    ).toBe(false);
    expect(
      registerSchema.safeParse({ email: "test@example.com", password: "" }).success,
    ).toBe(false);
    expect(
      registerSchema.safeParse({ email: "test@example.com", password: 12345678 }).success,
    ).toBe(false);
    expect(
      loginSchema.parse({ email: "USER@EXAMPLE.COM", password: "x" }).email,
    ).toBe("user@example.com");
    expect(loginSchema.safeParse({ email: "user@example.com", password: "" }).success).toBe(false);
  });

  it("I1-VAL-AUT-001 [PA/P1] aplica límites y opcionalidad de refresh/logout", () => {
    expect(refreshSchema.safeParse({ refreshToken: textOfLength(19) }).success).toBe(false);
    expect(refreshSchema.safeParse({ refreshToken: textOfLength(20) }).success).toBe(true);
    expect(logoutSchema.parse({})).toEqual({});
    expect(logoutSchema.safeParse({ refreshToken: textOfLength(19) }).success).toBe(false);
    expect(logoutSchema.safeParse({ refreshToken: textOfLength(20) }).success).toBe(true);
  });

  it("I1-VAL-AUT-001 [PA/P1] valida challenge y OTP de seis dígitos", () => {
    const challengeToken = textOfLength(32);

    expect(verifyOtpSchema.safeParse({ challengeToken, otp: "123456" }).success).toBe(true);
    for (const otp of ["12345", "1234567", "12x456"]) {
      expect(verifyOtpSchema.safeParse({ challengeToken, otp }).success).toBe(false);
    }
    expect(
      verifyOtpSchema.safeParse({ challengeToken: textOfLength(31), otp: "123456" }).success,
    ).toBe(false);
    expect(resendOtpSchema.safeParse({ challengeToken }).success).toBe(true);
    expect(resendOtpSchema.safeParse({ challengeToken: textOfLength(31) }).success).toBe(false);
  });
});
