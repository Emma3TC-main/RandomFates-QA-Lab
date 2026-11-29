import { describe, expect, it, jest } from "@jest/globals";

const guardResolver = require("../../guards/forbid-external-imports.cjs") as (
  request: string,
  options: { defaultResolver: (request: string) => string },
) => string;

describe("protecciones I1-A", () => {
  it("rechaza imports de Prisma, mail, PayPal, realtime, app y server", () => {
    const defaultResolver = jest.fn((request: string) => request);
    const forbidden = [
      "../../../src/infrastructure/prisma/prisma.client",
      "../../../src/infrastructure/mail/mail.service",
      "../../../src/modules/billing/gateways/paypal.gateway",
      "../../../src/infrastructure/websocket/realtime.service",
      "../../../src/app",
      "../../../src/server",
    ];

    for (const request of forbidden) {
      expect(() => guardResolver(request, { defaultResolver })).toThrow(
        "I1-A prohíbe resolver el import externo",
      );
    }
    expect(defaultResolver).not.toHaveBeenCalled();
  });

  it("permite imports puros y bloquea fetch", () => {
    const defaultResolver = jest.fn((request: string) => `resolved:${request}`);

    expect(guardResolver("node:crypto", { defaultResolver })).toBe("resolved:node:crypto");
    expect(() => globalThis.fetch("https://example.invalid")).toThrow(
      "I1-A prohíbe cualquier acceso de red",
    );
  });
});
