import { z } from "zod";
import {
  UserRole,
  SubscriptionStatus,
} from "../../../shared/enums/domain.enums";

export const listUsersQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().trim().optional(),
});

export const updateUserStatusSchema = z.object({
  isActive: z.boolean().optional(),
  role: z.enum([UserRole.ADMIN, UserRole.USER, UserRole.PREMIUM]).optional(),
  subscriptionStatus: z
    .enum([
      SubscriptionStatus.ACTIVE,
      SubscriptionStatus.EXPIRED,
      SubscriptionStatus.CANCELLED,
    ])
    .optional(),
});

export const updateProfileSchema = z
  .object({
    email: z.string().trim().email().toLowerCase().optional(),
    currentPassword: z.string().min(8).optional(),
    newPassword: z.string().min(8).max(72).optional(),
  })
  .refine((data) => !data.newPassword || Boolean(data.currentPassword), {
    message: "Debes enviar la contraseña actual para cambiar tu contraseña",
    path: ["currentPassword"],
  });

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
