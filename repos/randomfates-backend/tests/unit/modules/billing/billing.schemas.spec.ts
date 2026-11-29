import { describe, expect, it } from "@jest/globals";
import {
  approvePaymentSchema,
  capturePaypalOrderSchema,
  createPaypalOrderSchema,
  createPlanSchema,
  subscribeSchema,
} from "../../../../src/modules/billing/validators/billing.schemas";
import { VALID_UUID, textOfLength } from "../../../fixtures/validator.fixtures";

describe("validadores Billing", () => {
  it("I1-VAL-BIL-001 [PA/P1] valida plan, precio y default de features", () => {
    expect(createPlanSchema.parse({ name: "  Free  ", price: 0 })).toEqual({
      name: "Free",
      price: 0,
      features: {},
    });
    expect(createPlanSchema.safeParse({ name: "x", price: 0 }).success).toBe(false);
    expect(createPlanSchema.safeParse({ name: "ok", price: "0" }).success).toBe(false);
    expect(createPlanSchema.safeParse({ name: "Free", price: -0.01 }).success).toBe(false);
    expect(createPlanSchema.safeParse({ name: textOfLength(2), price: 0 }).success).toBe(true);
    expect(createPlanSchema.safeParse({ name: textOfLength(100), price: 0 }).success).toBe(true);
    expect(
      createPlanSchema.parse({ name: "Premium", price: 10, features: { executions: 10 } }).features,
    ).toEqual({ executions: 10 });
  });

  it("I1-VAL-BIL-001 [PA/P1] restringe meses 1..24 y aplica default", () => {
    expect(subscribeSchema.parse({ planId: VALID_UUID }).months).toBe(1);
    expect(subscribeSchema.safeParse({ planId: VALID_UUID, months: 0 }).success).toBe(false);
    expect(subscribeSchema.safeParse({ planId: VALID_UUID, months: 1 }).success).toBe(true);
    expect(subscribeSchema.safeParse({ planId: VALID_UUID, months: 24 }).success).toBe(true);
    expect(subscribeSchema.safeParse({ planId: VALID_UUID, months: 25 }).success).toBe(false);
    expect(subscribeSchema.safeParse({ planId: "invalid" }).success).toBe(false);
  });

  it("I1-VAL-BIL-001 [PA/P1] aplica paths PayPal por defecto", () => {
    expect(createPaypalOrderSchema.parse({ planId: VALID_UUID })).toEqual({
      planId: VALID_UUID,
      successPath: "/billing/success",
      cancelPath: "/billing/cancel",
    });
    expect(
      createPaypalOrderSchema.parse({
        planId: VALID_UUID,
        successPath: " /ok ",
        cancelPath: " /cancel ",
      }),
    ).toMatchObject({ successPath: "/ok", cancelPath: "/cancel" });
  });

  it("I1-VAL-BIL-001 [PA/P1] restringe referencias a 3..255 y defaults gateway", () => {
    expect(capturePaypalOrderSchema.safeParse({ orderId: textOfLength(2) }).success).toBe(false);
    expect(capturePaypalOrderSchema.safeParse({ orderId: textOfLength(3) }).success).toBe(true);
    expect(capturePaypalOrderSchema.safeParse({ orderId: textOfLength(255) }).success).toBe(true);
    expect(capturePaypalOrderSchema.safeParse({ orderId: textOfLength(256) }).success).toBe(false);

    expect(
      approvePaymentSchema.parse({
        subscriptionId: VALID_UUID,
        transactionReference: "ref",
      }).gatewayResponse,
    ).toEqual({});
    expect(
      approvePaymentSchema.safeParse({
        subscriptionId: VALID_UUID,
        transactionReference: "xx",
      }).success,
    ).toBe(false);
  });
});
