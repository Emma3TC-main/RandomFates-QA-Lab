import crypto from "crypto";
import { describe, expect, it, jest } from "@jest/globals";
import {
  generatePublicToken,
  generateRefreshToken,
  sha256,
} from "../../../src/shared/utils/tokens";

describe("utilidades criptográficas", () => {
  it("I1-CRY-001 [PA/P0] coincide con el vector SHA-256 estándar de abc", () => {
    expect(sha256("abc")).toBe(
      "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad",
    );
  });

  it("I1-CRY-002 [PA/P1] genera tokens exactos desde 24 y 48 bytes controlados", () => {
    const randomBytes = jest.spyOn(crypto, "randomBytes") as unknown as ReturnType<typeof jest.fn>;
    randomBytes.mockImplementation((size: unknown) => {
      if (size === 24) return Buffer.alloc(24, 0x12);
      if (size === 48) return Buffer.alloc(48, 0x34);
      throw new Error(`Tamaño inesperado: ${size}`);
    });

    expect(generatePublicToken()).toBe("12".repeat(24));
    expect(generateRefreshToken()).toBe("34".repeat(48));
    expect(randomBytes).toHaveBeenNthCalledWith(1, 24);
    expect(randomBytes).toHaveBeenNthCalledWith(2, 48);
  });
});
