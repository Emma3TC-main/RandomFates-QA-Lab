import type { Request, Response } from "express";
import { successResponse } from "../../../shared/dto/api-response";
import { UnauthorizedException } from "../../../shared/exceptions/http.exception";
import { userService } from "../services/user.service";
import {
  listUsersQuerySchema,
  updateProfileSchema,
  updateUserStatusSchema,
} from "../validators/user.schemas";

import { auditService } from "../../audit/services/audit.service";
import { idParamSchema } from "../../../shared/validators/common.schemas";

const requireUser = (req: Request) => {
  if (!req.authUser) throw new UnauthorizedException();
  return req.authUser;
};

export const userController = {
  async list(req: Request, res: Response): Promise<void> {
    const query = listUsersQuerySchema.parse(req.query);
    const data = await userService.list(query);
    res.json(
      successResponse("Usuarios obtenidos", data.items, {
        pagination: data.pagination,
      }),
    );
  },

  async getById(req: Request, res: Response): Promise<void> {
    const { id } = idParamSchema.parse(req.params);
    const data = await userService.getById(id);
    res.json(successResponse("Usuario obtenido", data));
  },

  async updateMe(req: Request, res: Response): Promise<void> {
    const user = requireUser(req);
    const input = updateProfileSchema.parse(req.body);
    const data = await userService.updateProfile(user.id, input);

    void auditService
      .register({
        userId: user.id,
        entityType: "User",
        entityId: user.id,
        action: "USER_UPDATE_PROFILE",
        payload: {
          changedEmail: Boolean(input.email),
          changedPassword: Boolean(input.newPassword),
        },
        req,
      })
      .catch(console.error);

    res.json(successResponse("Perfil actualizado", data));
  },

  async updateStatus(req: Request, res: Response): Promise<void> {
    const input = updateUserStatusSchema.parse(req.body);

    const { id } = idParamSchema.parse(req.params);
    const data = await userService.updateStatus(id, input);

    void auditService
      .register({
        userId: req.authUser?.id,
        entityType: "User",
        entityId: data.id,
        action: "ADMIN_UPDATE_USER_STATUS",
        payload: {
          targetUserId: data.id,
          changes: input,
        },
        req,
      })
      .catch(console.error);

    res.json(successResponse("Usuario actualizado", data));
  },
};
