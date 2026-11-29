import { prisma } from "../../../infrastructure/prisma/prisma.client";
import { Prisma } from "../../../generated/prisma/client";
import { DomainEvent } from "../../../infrastructure/events/domain-events";
import { env } from "../../../config/env";
import {
  PaymentStatus,
  SubscriptionStatus,
  UserRole,
} from "../../../shared/enums/domain.enums";
import {
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from "../../../shared/exceptions/http.exception";
import { paypalGateway } from "../gateways/paypal.gateway";
import { entitlementsService } from "./entitlements.service";
import type {
  ApprovePaymentInput,
  CreatePaypalOrderInput,
  CreatePlanInput,
  SubscribeInput,
} from "../validators/billing.schemas";

const DEFAULT_PLANS = [
  {
    name: "Free",
    price: 0,
    features: {
      tier: "FREE",
      billingPeriodMonths: 0,
      allowCsvImport: false,
      allowApiImport: false,
      maxRaffles: 3,
      maxParticipantsPerRaffle: 25,
      maxBulkParticipants: 0,
      maxExecutionsPerMonth: 5,
      label: "Para probar el MVP",
    },
  },
  {
    name: "Premium Mensual",
    price: 9,
    features: {
      tier: "PREMIUM",
      billingPeriodMonths: 1,
      allowCsvImport: true,
      allowApiImport: true,
      maxRaffles: -1,
      maxParticipantsPerRaffle: 1000,
      maxBulkParticipants: 1000,
      maxExecutionsPerMonth: -1,
      exportResults: true,
      advancedAudit: true,
      badge: "RECOMENDADO",
      offer: "Sandbox PayPal",
    },
  },
  {
    name: "Premium Anual",
    price: 89,
    features: {
      tier: "PREMIUM",
      billingPeriodMonths: 12,
      allowCsvImport: true,
      allowApiImport: true,
      maxRaffles: -1,
      maxParticipantsPerRaffle: 2000,
      maxBulkParticipants: 2000,
      maxExecutionsPerMonth: -1,
      exportResults: true,
      advancedAudit: true,
      badge: "2 MESES GRATIS",
      offer: "Ahorro frente al mensual",
    },
  },
  {
    name: "Creator Pro",
    price: 19,
    features: {
      tier: "PREMIUM",
      billingPeriodMonths: 1,
      allowCsvImport: true,
      allowApiImport: true,
      maxRaffles: -1,
      maxParticipantsPerRaffle: 5000,
      maxBulkParticipants: 5000,
      maxExecutionsPerMonth: -1,
      exportResults: true,
      advancedAudit: true,
      badge: "ALTO VOLUMEN",
      offer: "Para campañas grandes",
    },
  },
];

const toDecimalNumber = (value: unknown) => Number(value || 0);

const normalizeAmount = (value: unknown) => toDecimalNumber(value).toFixed(2);

const getBillingMonths = (plan: any, fallback = 1) => {
  const features = (plan.features || {}) as Record<string, unknown>;
  const months = Number(features.billingPeriodMonths || fallback);
  return Number.isFinite(months) && months > 0 ? months : fallback;
};

const ensureDefaultPlans = async () => {
  for (const plan of DEFAULT_PLANS) {
    const exists = await prisma.plan.findFirst({ where: { name: plan.name } });
    if (!exists) {
      await prisma.plan.create({
        data: {
          name: plan.name,
          price: plan.price,
          features: plan.features as Prisma.InputJsonValue,
        },
      });
    }
  }
};

const buildUrl = (path: string) => {
  const base = env.frontendBaseUrl.replace(/\/+$/, "");
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${base}${normalizedPath}`;
};

export const billingService = {
  async createPlan(input: CreatePlanInput) {
    return prisma.plan.create({
      data: {
        name: input.name,
        price: input.price,
        features: input.features as Prisma.InputJsonValue,
      },
    });
  },

  async listPlans() {
    await ensureDefaultPlans();
    return prisma.plan.findMany({
      orderBy: [{ price: "asc" }, { createdAt: "asc" }],
    });
  },

  async subscribe(userId: string, input: SubscribeInput) {
    const plan = await prisma.plan.findUnique({ where: { id: input.planId } });
    if (!plan) throw new NotFoundException("Plan no encontrado");

    const active = await prisma.subscription.findFirst({
      where: { userId, isActive: true, endsAt: { gt: new Date() } },
    });
    if (active)
      throw new ConflictException("El usuario ya tiene una suscripción activa");

    const startsAt = new Date();
    const endsAt = new Date(startsAt);
    endsAt.setMonth(endsAt.getMonth() + input.months);

    return prisma.subscription.create({
      data: {
        userId,
        planId: input.planId,
        startsAt,
        endsAt,
        isActive: false,
      },
      include: { plan: true },
    });
  },

  async getActiveSubscription(userId: string) {
    return prisma.subscription.findFirst({
      where: { userId, isActive: true, endsAt: { gt: new Date() } },
      include: { plan: true, payments: true },
      orderBy: { createdAt: "desc" },
    });
  },

  async getAccount(userId: string, role?: string) {
    const [subscription, payments, accountSummary] = await Promise.all([
      this.getActiveSubscription(userId),
      this.listPayments(userId, role),
      entitlementsService.getAccountSummary(userId, role),
    ]);

    return {
      subscription,
      payments,
      ...accountSummary,
    };
  },

  async listPayments(userId: string, role?: string) {
    const where =
      role === UserRole.ADMIN
        ? {}
        : {
            subscription: { userId },
          };

    return prisma.payment.findMany({
      where,
      include: { subscription: { include: { plan: true } } },
      orderBy: { createdAt: "desc" },
      take: 50,
    });
  },

  async createPaypalOrder(userId: string, input: CreatePaypalOrderInput) {
    await ensureDefaultPlans();
    const plan = await prisma.plan.findUnique({ where: { id: input.planId } });
    if (!plan) throw new NotFoundException("Plan no encontrado");

    const amount = toDecimalNumber(plan.price);
    if (amount <= 0) {
      throw new ForbiddenException("El plan Free no requiere pasarela de pago");
    }

    const active = await prisma.subscription.findFirst({
      where: { userId, isActive: true, endsAt: { gt: new Date() } },
    });
    if (active) {
      throw new ConflictException("El usuario ya tiene una suscripción activa");
    }

    const months = getBillingMonths(plan, 1);
    const startsAt = new Date();
    const endsAt = new Date(startsAt);
    endsAt.setMonth(endsAt.getMonth() + months);

    const subscription = await prisma.subscription.create({
      data: {
        userId,
        planId: plan.id,
        startsAt,
        endsAt,
        isActive: false,
      },
      include: { plan: true },
    });

    const paypalOrder = await paypalGateway.createOrder({
      referenceId: subscription.id,
      planName: plan.name,
      amount: normalizeAmount(plan.price),
      currency: env.paypalCurrency,
      returnUrl: buildUrl(input.successPath),
      cancelUrl: buildUrl(input.cancelPath),
    });

    const approvalUrl = paypalOrder.links?.find(
      (link: any) => link.rel === "approve",
    )?.href;

    const payment = await prisma.payment.create({
      data: {
        subscriptionId: subscription.id,
        transactionReference: paypalOrder.id,
        amount: plan.price,
        currency: env.paypalCurrency,
        status: PaymentStatus.PENDING,
        gatewayResponse: paypalOrder as Prisma.InputJsonValue,
      },
    });

    return {
      orderId: paypalOrder.id,
      approvalUrl,
      subscription,
      payment,
    };
  },

  async capturePaypalOrder(userId: string, input: { orderId: string }) {
    const payment = await prisma.payment.findUnique({
      where: { transactionReference: input.orderId },
      include: { subscription: { include: { plan: true, user: true } } },
    });

    if (!payment) throw new NotFoundException("Pago PayPal no encontrado");
    if (payment.subscription.userId !== userId) {
      throw new ForbiddenException("No puedes capturar un pago de otra cuenta");
    }

    if (payment.status === PaymentStatus.SUCCESS) {
      return {
        payment,
        subscription: payment.subscription,
        alreadyCaptured: true,
      };
    }

    const capture = await paypalGateway.captureOrder(input.orderId);
    const captureStatus = capture?.status;
    if (captureStatus !== "COMPLETED") {
      await prisma.payment.update({
        where: { id: payment.id },
        data: {
          status: PaymentStatus.FAILED,
          gatewayResponse: capture as Prisma.InputJsonValue,
        },
      });
      throw new ConflictException(
        "PayPal no completó la captura del pago",
        capture,
      );
    }

    const updated = await prisma.$transaction(async (tx: any) => {
      await tx.subscription.updateMany({
        where: { userId, isActive: true },
        data: { isActive: false },
      });

      const updatedPayment = await tx.payment.update({
        where: { id: payment.id },
        data: {
          status: PaymentStatus.SUCCESS,
          gatewayResponse: capture as Prisma.InputJsonValue,
        },
      });

      const updatedSubscription = await tx.subscription.update({
        where: { id: payment.subscriptionId },
        data: { isActive: true },
        include: { plan: true },
      });

      await tx.user.update({
        where: { id: userId },
        data: {
          subscriptionStatus: SubscriptionStatus.ACTIVE,
          role: UserRole.PREMIUM,
        },
      });

      await tx.auditLog.create({
        data: {
          userId,
          entityType: "Subscription",
          entityId: payment.subscriptionId,
          action: DomainEvent.PaymentApproved,
          payload: {
            provider: "PAYPAL",
            orderId: input.orderId,
            paymentId: payment.id,
            planName: payment.subscription.plan.name,
          } as Prisma.InputJsonValue,
        },
      });

      return { payment: updatedPayment, subscription: updatedSubscription };
    });

    return updated;
  },

  async cancelActiveSubscription(userId: string) {
    const subscription = await prisma.subscription.findFirst({
      where: { userId, isActive: true, endsAt: { gt: new Date() } },
      orderBy: { createdAt: "desc" },
    });

    if (!subscription)
      throw new NotFoundException("No tienes una suscripción activa");

    return prisma.$transaction(async (tx: any) => {
      const updated = await tx.subscription.update({
        where: { id: subscription.id },
        data: { isActive: false },
        include: { plan: true, payments: true },
      });

      await tx.user.update({
        where: { id: userId },
        data: {
          subscriptionStatus: SubscriptionStatus.CANCELLED,
          role: UserRole.USER,
        },
      });

      return updated;
    });
  },

  async approvePayment(input: ApprovePaymentInput) {
    const subscription = await prisma.subscription.findUnique({
      where: { id: input.subscriptionId },
      include: { plan: true, user: true },
    });
    if (!subscription) throw new NotFoundException("Suscripción no encontrada");

    const payment = await prisma.$transaction(async (tx: any) => {
      const createdPayment = await tx.payment.create({
        data: {
          subscriptionId: subscription.id,
          transactionReference: input.transactionReference,
          amount: subscription.plan.price,
          currency: env.paypalCurrency,
          status: PaymentStatus.SUCCESS,
          gatewayResponse: input.gatewayResponse as Prisma.InputJsonValue,
        },
      });

      await tx.subscription.update({
        where: { id: subscription.id },
        data: { isActive: true },
      });
      await tx.user.update({
        where: { id: subscription.userId },
        data: {
          subscriptionStatus: SubscriptionStatus.ACTIVE,
          role: UserRole.PREMIUM,
        },
      });

      await tx.auditLog.create({
        data: {
          userId: subscription.userId,
          entityType: "Subscription",
          entityId: subscription.id,
          action: DomainEvent.PaymentApproved,
          payload: {
            paymentId: createdPayment.id,
            transactionReference: input.transactionReference,
          } as Prisma.InputJsonValue,
        },
      });

      return createdPayment;
    });

    return payment;
  },
};
