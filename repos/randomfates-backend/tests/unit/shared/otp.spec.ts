import crypto from "crypto";
import { describe, expect, it, jest } from "@jest/globals";

jest.mock("../../../src/config/env", () => ({
  env: { otpPepper: "i1-a-public-test-pepper" },
}));

import {
  generateChallengeToken,
  generateOtpCode,
  hashOtp,
  maskEmail,
} from "../../../src/shared/utils/otp";

describe("utilidades OTP con configuración sintética", () => {
  it("I1-OTP-001 [PM/P1] caracteriza seis dígitos y upper bound exclusivo", () => {
    const randomInt = jest.spyOn(crypto, "randomInt") as unknown as ReturnType<typeof jest.fn>;
    randomInt.mockReturnValueOnce(100000).mockReturnValueOnce(999998);

    expect(generateOtpCode()).toBe("100000");
    expect(generateOtpCode()).toBe("999998");
    expect(randomInt).toHaveBeenNthCalledWith(1, 100000, 999999);
    expect(randomInt).toHaveBeenNthCalledWith(2, 100000, 999999);
  });

  it("I1-OTP-002 [PA/P1] genera un challenge exacto de 64 hex", () => {
    const randomBytes = jest.spyOn(crypto, "randomBytes") as unknown as ReturnType<typeof jest.fn>;
    randomBytes.mockReturnValue(Buffer.alloc(32, 0xcd));

    expect(generateChallengeToken()).toBe("cd".repeat(32));
  });

  it("I1-OTP-003 [PA/P1] mantiene el hash y sensibiliza cada componente", () => {
    const expected = crypto
      .createHash("sha256")
      .update("123456:challenge:i1-a-public-test-pepper")
      .digest("hex");

    expect(hashOtp("123456", "challenge")).toBe(expected);
    expect(hashOtp("123457", "challenge")).not.toBe(expected);
    expect(hashOtp("123456", "challenge-2")).not.toBe(expected);
    expect(expected).not.toContain("i1-a-public-test-pepper");

    jest.resetModules();
    jest.doMock("../../../src/config/env", () => ({
      env: { otpPepper: "i1-a-alternative-public-test-pepper" },
    }));
    const { hashOtp: hashOtpWithAlternativePepper } = require(
      "../../../src/shared/utils/otp"
    ) as typeof import("../../../src/shared/utils/otp");
    const alternativePepperHash = hashOtpWithAlternativePepper(
      "123456",
      "challenge",
    );

    expect(alternativePepperHash).toBe(
      crypto
        .createHash("sha256")
        .update("123456:challenge:i1-a-alternative-public-test-pepper")
        .digest("hex"),
    );
    expect(alternativePepperHash).not.toBe(expected);
  });

  it("I1-OTP-004 [PM/P1] caracteriza máscaras normales, cortas y entradas inválidas", () => {
    expect(maskEmail("alice@example.test")).toBe("al***@example.test");
    expect(maskEmail("a@example.test")).toBe("a***@example.test");
    expect(maskEmail("ab@example.test")).toBe("a***@example.test");
    expect(maskEmail("sin-arroba")).toBe("correo oculto");
    expect(maskEmail("alice@")).toBe("correo oculto");
  });
});
