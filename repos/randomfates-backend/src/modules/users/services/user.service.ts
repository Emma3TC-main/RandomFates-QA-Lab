import bcrypt from "bcrypt";
import { env } from "../../../config/env";
import { prisma } from "../../../infrastructure/prisma/prisma.client";
import { Prisma } from "../../../generated/prisma/client";
import type {
  SubscriptionStatusValue,
  UserRoleValue,
} from "../../../shared/enums/domain.enums";
import {
  ConflictException,
  NotFoundException,
  UnauthorizedException,
} from "../../../shared/exceptions/http.exception";
import type { UpdateProfileInput } from "../validators/user.schemas";

const selectUser = {
  id: true,
  email: true,
  role: true,
  subscriptionStatus: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
} satisfies Prisma.UserSelect;

export const userService = {
  async list(params: { page: number; limit: number; search?: string }) {
    const skip = (params.page - 1) * params.limit;
    const where: Prisma.UserWhereInput = {
      deletedAt: null,
      ...(params.search
        ? {
            email: {
              contains: params.search,
              mode: Prisma.QueryMode.insensitive,
            },
          }
        : {}),
    };

    const [items, total] = await Promise.all([
      prisma.user.findMany({
        where,
        select: selectUser,
        skip,
        take: params.limit,
        orderBy: { createdAt: "desc" },
      }),
      prisma.user.count({ where }),
    ]);

    return {
      items,
      pagination: {
        page: params.page,
        limit: params.limit,
        total,
        pages: Math.ceil(total / params.limit),
      },
    };
  },

  async getById(id: string) {
    const user = await prisma.user.findFirst({
      where: { id, deletedAt: null },
      select: selectUser,
    });
    if (!user) throw new NotFoundException("Usuario no encontrado");
    return user;
  },

  async updateProfile(id: string, input: UpdateProfileInput) {
    const user = await prisma.user.findFirst({
      where: { id, deletedAt: null },
    });
    if (!user) throw new NotFoundException("Usuario no encontrado");

    const data: Prisma.UserUpdateInput = {};

    if (input.email && input.email !== user.email) {
      const existing = await prisma.user.findUnique({
        where: { email: input.email },
      });
      if (existing && existing.id !== id) {
        throw new ConflictException("Ya existe una cuenta con ese correo");
      }
      data.email = input.email;
    }

    if (input.newPassword) {
      const valid = await bcrypt.compare(
        input.currentPassword || "",
        user.passwordHash,
      );
      if (!valid)
        throw new UnauthorizedException("Contraseña actual incorrecta");
      data.passwordHash = await bcrypt.hash(
        input.newPassword,
        env.bcryptSaltRounds,
      );
    }

    if (Object.keys(data).length === 0) return this.getById(id);

    return prisma.user.update({ where: { id }, data, select: selectUser });
  },

  async updateStatus(
    id: string,
    data: {
      isActive?: boolean;
      role?: UserRoleValue;
      subscriptionStatus?: SubscriptionStatusValue;
    },
  ) {
    await this.getById(id);
    return prisma.user.update({ where: { id }, data, select: selectUser });
  },
};
