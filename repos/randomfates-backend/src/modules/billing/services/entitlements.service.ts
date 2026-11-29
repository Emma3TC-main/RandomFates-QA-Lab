import { prisma } from "../../../infrastructure/prisma/prisma.client";
import { Prisma } from "../../../generated/prisma/client";
import {
  ForbiddenException,
  NotFoundException,
} from "../../../shared/exceptions/http.exception";
import {
  SubscriptionStatus,
  UserRole,
} from "../../../shared/enums/domain.enums";

export type Entitlements = {
  tier: "FREE" | "PREMIUM" | "ADMIN";
  planName: string;
  allowCsvImport: boolean;
  allowApiImport: boolean;
  allowManualParticipants: boolean;
  maxParticipantsPerRaffle: number;
  maxBulkParticipants: number;
  maxExecutionsPerMonth: number;
  maxRaffles: number;
  advancedAudit: boolean;
  exportResults: boolean;
};

const FREE_ENTITLEMENTS: Entitlements = {
  tier: "FREE",
  planName: "Free",
  allowCsvImport: false,
  allowApiImport: false,
  allowManualParticipants: true,
  maxParticipantsPerRaffle: 25,
  maxBulkParticipants: 0,
  maxExecutionsPerMonth: 5,
  maxRaffles: 3,
  advancedAudit: false,
  exportResults: false,
};

const PREMIUM_ENTITLEMENTS: Entitlements = {
  tier: "PREMIUM",
  planName: "Premium",
  allowCsvImport: true,
  allowApiImport: true,
  allowManualParticipants: true,
  maxParticipantsPerRaffle: 1000,
  maxBulkParticipants: 1000,
  maxExecutionsPerMonth: -1,
  maxRaffles: -1,
  advancedAudit: true,
  exportResults: true,
};

const ADMIN_ENTITLEMENTS: Entitlements = {
  ...PREMIUM_ENTITLEMENTS,
  tier: "ADMIN",
  planName: "Administrador",
};

const numberFeature = (
  features: Record<string, unknown>,
  key: keyof Entitlements,
  fallback: number,
) => {
  const raw = features[key as string];
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const boolFeature = (
  features: Record<string, unknown>,
  key: keyof Entitlements,
  fallback: boolean,
) => {
  const raw = features[key as string];
  return typeof raw === "boolean" ? raw : fallback;
};

const currentPeriod = () => {
  const now = new Date();
  const periodStart = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1),
  );
  const periodEnd = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1),
  );
  return { periodStart, periodEnd };
};

export const entitlementsService = {
  async getForUser(userId: string, role?: string): Promise<Entitlements> {
    if (role === UserRole.ADMIN) return ADMIN_ENTITLEMENTS;

    const user = await prisma.user.findFirst({
      where: { id: userId, deletedAt: null, isActive: true },
      include: {
        subscriptions: {
          where: { isActive: true, endsAt: { gt: new Date() } },
          include: { plan: true },
          orderBy: { createdAt: "desc" },
          take: 1,
        },
      },
    });

    if (!user) throw new NotFoundException("Usuario no encontrado");

    const activeSubscription = user.subscriptions[0];
    const isPremium =
      user.role === UserRole.PREMIUM ||
      user.subscriptionStatus === SubscriptionStatus.ACTIVE ||
      Boolean(activeSubscription);

    if (!isPremium) return FREE_ENTITLEMENTS;

    const features = ((activeSubscription?.plan?.features ?? {}) ||
      {}) as Record<string, unknown>;

    return {
      ...PREMIUM_ENTITLEMENTS,
      planName: activeSubscription?.plan?.name ?? PREMIUM_ENTITLEMENTS.planName,
      allowCsvImport: boolFeature(features, "allowCsvImport", true),
      allowApiImport: boolFeature(features, "allowApiImport", true),
      allowManualParticipants: boolFeature(
        features,
        "allowManualParticipants",
        true,
      ),
      maxParticipantsPerRaffle: numberFeature(
        features,
        "maxParticipantsPerRaffle",
        PREMIUM_ENTITLEMENTS.maxParticipantsPerRaffle,
      ),
      maxBulkParticipants: numberFeature(
        features,
        "maxBulkParticipants",
        PREMIUM_ENTITLEMENTS.maxBulkParticipants,
      ),
      maxExecutionsPerMonth: numberFeature(
        features,
        "maxExecutionsPerMonth",
        PREMIUM_ENTITLEMENTS.maxExecutionsPerMonth,
      ),
      maxRaffles: numberFeature(
        features,
        "maxRaffles",
        PREMIUM_ENTITLEMENTS.maxRaffles,
      ),
      advancedAudit: boolFeature(features, "advancedAudit", true),
      exportResults: boolFeature(features, "exportResults", true),
    };
  },

  async assertCanCreateRaffle(userId: string, role?: string) {
    const entitlements = await this.getForUser(userId, role);
    if (entitlements.maxRaffles < 0) return entitlements;

    const currentCount = await prisma.raffle.count({
      where: { userId, deletedAt: null },
    });

    if (currentCount >= entitlements.maxRaffles) {
      throw new ForbiddenException(
        `Tu plan Free permite hasta ${entitlements.maxRaffles} sorteos. Actualiza tu suscripción para crear más.`,
      );
    }

    return entitlements;
  },

  async assertCanUseParticipantsFeature(params: {
    userId: string;
    role?: string;
    raffleId: string;
    source: "MANUAL" | "CSV" | "API";
    incomingCount: number;
  }) {
    const entitlements = await this.getForUser(params.userId, params.role);

    if (params.source === "CSV" && !entitlements.allowCsvImport) {
      throw new ForbiddenException(
        "La carga CSV está reservada para planes Premium. Puedes registrar participantes manualmente en el plan Free.",
      );
    }

    if (params.source === "API" && !entitlements.allowApiImport) {
      throw new ForbiddenException(
        "La importación por API está reservada para planes Premium.",
      );
    }

    if (
      params.incomingCount > 1 &&
      params.incomingCount > entitlements.maxBulkParticipants
    ) {
      throw new ForbiddenException(
        `Tu plan permite importar hasta ${entitlements.maxBulkParticipants} participantes por lote.`,
      );
    }

    if (entitlements.maxParticipantsPerRaffle >= 0) {
      const currentCount = await prisma.participant.count({
        where: { raffleId: params.raffleId, deletedAt: null },
      });

      if (
        currentCount + params.incomingCount >
        entitlements.maxParticipantsPerRaffle
      ) {
        throw new ForbiddenException(
          `Tu plan permite hasta ${entitlements.maxParticipantsPerRaffle} participantes por sorteo.`,
        );
      }
    }

    return entitlements;
  },

  async assertCanExecute(userId: string, role?: string) {
    const entitlements = await this.getForUser(userId, role);
    if (entitlements.maxExecutionsPerMonth < 0) return entitlements;

    const { periodStart, periodEnd } = currentPeriod();
    const usage = await prisma.usageMetric.findFirst({
      where: {
        userId,
        metricType: "FREE_EXECUTIONS",
        periodStart,
        periodEnd,
      },
    });

    const used = usage?.metricValue ?? 0;
    if (used >= entitlements.maxExecutionsPerMonth) {
      throw new ForbiddenException(
        `Alcanzaste tus ${entitlements.maxExecutionsPerMonth} ejecuciones gratuitas de este mes. Activa Premium para continuar.`,
      );
    }

    return entitlements;
  },

  async incrementExecutionUsage(userId: string, role?: string) {
    const entitlements = await this.getForUser(userId, role);
    if (entitlements.maxExecutionsPerMonth < 0) return null;

    const { periodStart, periodEnd } = currentPeriod();
    const existing = await prisma.usageMetric.findFirst({
      where: {
        userId,
        metricType: "FREE_EXECUTIONS",
        periodStart,
        periodEnd,
      },
    });

    if (existing) {
      return prisma.usageMetric.update({
        where: { id: existing.id },
        data: { metricValue: { increment: 1 } },
      });
    }

    return prisma.usageMetric.create({
      data: {
        userId,
        metricType: "FREE_EXECUTIONS",
        metricValue: 1,
        periodStart,
        periodEnd,
      },
    });
  },

  async getAccountSummary(userId: string, role?: string) {
    const entitlements = await this.getForUser(userId, role);
    const { periodStart, periodEnd } = currentPeriod();
    const usage = await prisma.usageMetric.findFirst({
      where: { userId, metricType: "FREE_EXECUTIONS", periodStart, periodEnd },
    });

    return {
      entitlements,
      usage: {
        freeExecutionsUsed: usage?.metricValue ?? 0,
        periodStart,
        periodEnd,
      },
    };
  },
};
