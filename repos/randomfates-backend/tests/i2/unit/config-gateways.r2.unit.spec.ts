import { afterEach, describe, expect, jest, test } from "@jest/globals";
import jwt from "jsonwebtoken";
import { jwtService } from "../../../src/infrastructure/security/jwt.service";

const ORIGINAL_ENV = { ...process.env };

const loadEnv = (overrides: Record<string, string | undefined>) => {
  jest.resetModules();
  process.env = { ...ORIGINAL_ENV };
  for (const [key, value] of Object.entries(overrides)) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  return require("../../../src/config/env") as typeof import("../../../src/config/env");
};

afterEach(() => {
  process.env = { ...ORIGINAL_ENV };
  jest.resetModules();
  jest.restoreAllMocks();
});

describe("I2-R2 configuration normalization", () => {
  test("I2-R2-UNIT-001 applies numeric, boolean and path normalization", () => {
    const { env } = loadEnv({
      PORT: "not-a-number",
      REFRESH_TOKEN_DAYS: "11",
      FORCE_REAL_EMAIL_IN_DEV: "YES",
      PAYPAL_ENABLE_MOCK: "0",
      ADMIN_API_SEGMENT: " private///",
    });
    expect(env.port).toBe(3000);
    expect(env.refreshTokenDays).toBe(11);
    expect(env.forceRealEmailInDev).toBe(true);
    expect(env.paypalEnableMock).toBe(false);
    expect(env.adminApiSegment).toBe("/private");
  });

  test("I2-R2-UNIT-002 rejects unsafe production CORS and admin paths", () => {
    expect(() => loadEnv({ NODE_ENV: "production", CORS_ORIGIN: "*", ADMIN_API_SEGMENT: "/ops" })).toThrow("CORS_ORIGIN");
    expect(() => loadEnv({ NODE_ENV: "production", CORS_ORIGIN: "https://example.test", ADMIN_API_SEGMENT: "/admin/" })).toThrow("ADMIN_API_SEGMENT");
  });
});

describe("I2-R2 JWT runtime characterization", () => {
  test("I2-R2-UNIT-009 preserves the open finding for valid tokens without mandatory claims", () => {
    const token = jwt.sign({ synthetic: true }, process.env.JWT_SECRET!, { expiresIn: "15m" });
    const verified = jwtService.verifyAccessToken(token) as unknown as Record<string, unknown>;
    expect(verified.synthetic).toBe(true);
    expect(verified.sub).toBeUndefined();
    expect(verified.email).toBeUndefined();
    expect(verified.role).toBeUndefined();
    expect(verified.subscriptionStatus).toBeUndefined();
  });
});

describe("I2-R2 PayPal gateway with local fetch doubles", () => {
  const input = {
    referenceId: "r2-reference",
    planName: "Premium",
    amount: "9.99",
    currency: "USD",
    returnUrl: "https://example.test/return",
    cancelUrl: "https://example.test/cancel",
  };

  const loadGateway = (env: Record<string, unknown>) => {
    jest.resetModules();
    jest.doMock("../../../src/config/env", () => ({ env }));
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    return require("../../../src/modules/billing/gateways/paypal.gateway").paypalGateway as typeof import("../../../src/modules/billing/gateways/paypal.gateway").paypalGateway;
  };

  test("I2-R2-UNIT-003 supports the mock order and capture paths", async () => {
    const gateway = loadGateway({ paypalMode: "sandbox", paypalEnableMock: true, paypalClientId: "", paypalClientSecret: "" });
    const order = await gateway.createOrder(input);
    expect(order.id).toMatch(/^MOCK-/);
    expect(order.links[0].href).toContain("mock=1");
    await expect(gateway.captureOrder(order.id)).resolves.toMatchObject({ status: "COMPLETED" });
  });

  test("I2-R2-UNIT-004 fails closed when real credentials are absent", async () => {
    const gateway = loadGateway({ paypalMode: "sandbox", paypalEnableMock: false, paypalClientId: "", paypalClientSecret: "" });
    await expect(gateway.createOrder(input)).rejects.toThrow("PayPal Sandbox no está configurado");
  });

  test("I2-R2-UNIT-005 diagnoses OAuth and operation failures without external I/O", async () => {
    const fetchMock = jest.fn<typeof fetch>();
    globalThis.fetch = fetchMock;
    const gateway = loadGateway({ paypalMode: "sandbox", paypalEnableMock: false, paypalClientId: "client", paypalClientSecret: "secret" });

    fetchMock.mockResolvedValueOnce({ ok: false, json: async () => ({ error: "invalid_client" }) } as Response);
    await expect(gateway.createOrder(input)).rejects.toThrow("access_token");

    fetchMock
      .mockResolvedValueOnce({ ok: true, json: async () => ({ access_token: "local-token" }) } as Response)
      .mockResolvedValueOnce({ ok: false, json: async () => ({ name: "UNPROCESSABLE_ENTITY" }) } as Response);
    await expect(gateway.createOrder(input)).rejects.toThrow("PayPal rechazó");
  });

  test("I2-R2-UNIT-006 maps successful live-mode requests and headers", async () => {
    const fetchMock = jest.fn<typeof fetch>();
    globalThis.fetch = fetchMock;
    fetchMock
      .mockResolvedValueOnce({ ok: true, json: async () => ({ access_token: "local-token" }) } as Response)
      .mockResolvedValueOnce({ ok: true, json: async () => ({ id: "ORDER-1", status: "CREATED" }) } as Response);
    const gateway = loadGateway({ paypalMode: "live", paypalEnableMock: false, paypalClientId: "client", paypalClientSecret: "secret" });
    await expect(gateway.createOrder(input)).resolves.toMatchObject({ id: "ORDER-1" });
    expect(fetchMock.mock.calls[0][0]).toBe("https://api-m.paypal.com/v1/oauth2/token");
    expect(fetchMock.mock.calls[1][0]).toBe("https://api-m.paypal.com/v2/checkout/orders");
  });
});

describe("I2-R2 mail adapter with a local Resend double", () => {
  const loadMail = (send: jest.Mock<(input: unknown) => Promise<unknown>>, overrides: Record<string, unknown>) => {
    jest.resetModules();
    jest.doMock("resend", () => ({ Resend: jest.fn(() => ({ emails: { send } })) }));
    jest.doMock("../../../src/config/env", () => ({
      env: { resendApiKey: "local-key", mailFrom: "qa@example.test", forceRealEmailInDev: true, ...overrides },
    }));
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    return require("../../../src/infrastructure/mail/mail.service").mailService as typeof import("../../../src/infrastructure/mail/mail.service").mailService;
  };

  test("I2-R2-UNIT-007 uses the development sink when real mail is disabled", async () => {
    const info = jest.spyOn(console, "info").mockImplementation(() => undefined);
    const service = loadMail(jest.fn<(input: unknown) => Promise<unknown>>(), { resendApiKey: "", forceRealEmailInDev: false });
    await expect(service.sendOtpEmail("qa@example.test", "123456")).resolves.toBeUndefined();
    expect(info).toHaveBeenCalled();
  });

  test("I2-R2-UNIT-008 maps local Resend success and failure", async () => {
    const info = jest.spyOn(console, "info").mockImplementation(() => undefined);
    const error = jest.spyOn(console, "error").mockImplementation(() => undefined);
    const send = jest.fn<(input: unknown) => Promise<unknown>>().mockResolvedValueOnce({ id: "mail-1" }).mockRejectedValueOnce(new Error("local failure"));
    const service = loadMail(send, {});
    await service.sendOtpEmail("qa@example.test", "123456");
    expect(send).toHaveBeenCalledWith(expect.objectContaining({ from: "qa@example.test", to: "qa@example.test" }));
    await expect(service.sendOtpEmail("qa@example.test", "654321")).rejects.toThrow("Error al enviar");
    expect(info).toHaveBeenCalled();
    expect(error).toHaveBeenCalled();
  });
});
