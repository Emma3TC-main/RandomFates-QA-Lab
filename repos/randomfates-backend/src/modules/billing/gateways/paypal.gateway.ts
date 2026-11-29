import { env } from "../../../config/env";
import { BadRequestException } from "../../../shared/exceptions/http.exception";

const PAYPAL_BASE_URL =
  env.paypalMode === "live"
    ? "https://api-m.paypal.com"
    : "https://api-m.sandbox.paypal.com";

type PayPalOrderInput = {
  referenceId: string;
  planName: string;
  amount: string;
  currency: string;
  returnUrl: string;
  cancelUrl: string;
};

const assertConfigured = () => {
  if (env.paypalEnableMock) return;
  if (!env.paypalClientId || !env.paypalClientSecret) {
    throw new BadRequestException(
      "PayPal Sandbox no está configurado. Define PAYPAL_CLIENT_ID y PAYPAL_CLIENT_SECRET o usa PAYPAL_ENABLE_MOCK=true para demo local.",
    );
  }
};

const requestPayPal = async <T>(
  path: string,
  init: RequestInit = {},
): Promise<T> => {
  assertConfigured();

  const auth = Buffer.from(
    `${env.paypalClientId}:${env.paypalClientSecret}`,
  ).toString("base64");

  const tokenResponse = await fetch(`${PAYPAL_BASE_URL}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });

  const tokenPayload = (await tokenResponse.json()) as {
    access_token?: string;
    error?: string;
  };
  if (!tokenResponse.ok || !tokenPayload.access_token) {
    throw new BadRequestException(
      "No se pudo obtener access_token de PayPal",
      tokenPayload,
    );
  }

  const response = await fetch(`${PAYPAL_BASE_URL}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${tokenPayload.access_token}`,
      "Content-Type": "application/json",
      ...(init.headers || {}),
    },
  });

  const payload = (await response.json()) as T;
  if (!response.ok) {
    throw new BadRequestException("PayPal rechazó la operación", payload);
  }

  return payload;
};

export const paypalGateway = {
  async createOrder(input: PayPalOrderInput) {
    if (env.paypalEnableMock) {
      const id = `MOCK-${Date.now()}`;
      return {
        id,
        status: "CREATED",
        links: [
          {
            rel: "approve",
            href: `${input.returnUrl}?token=${encodeURIComponent(id)}&mock=1`,
            method: "GET",
          },
        ],
      };
    }

    return requestPayPal<any>("/v2/checkout/orders", {
      method: "POST",
      headers: {
        Prefer: "return=representation",
        "PayPal-Request-Id": input.referenceId,
      },
      body: JSON.stringify({
        intent: "CAPTURE",
        purchase_units: [
          {
            reference_id: input.referenceId,
            description: `RandomFates - ${input.planName}`,
            amount: {
              currency_code: input.currency,
              value: input.amount,
            },
          },
        ],
        application_context: {
          brand_name: "RandomFates",
          landing_page: "LOGIN",
          user_action: "PAY_NOW",
          return_url: input.returnUrl,
          cancel_url: input.cancelUrl,
        },
      }),
    });
  },

  async captureOrder(orderId: string) {
    if (env.paypalEnableMock || orderId.startsWith("MOCK-")) {
      return {
        id: orderId,
        status: "COMPLETED",
        purchase_units: [
          {
            payments: {
              captures: [
                {
                  id: `${orderId}-CAPTURE`,
                  status: "COMPLETED",
                },
              ],
            },
          },
        ],
      };
    }

    return requestPayPal<any>(`/v2/checkout/orders/${orderId}/capture`, {
      method: "POST",
      headers: {
        Prefer: "return=representation",
        "PayPal-Request-Id": `capture-${orderId}`,
      },
    });
  },
};
