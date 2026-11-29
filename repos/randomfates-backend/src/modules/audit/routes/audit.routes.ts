import { Router } from "express";
import {
  authenticate,
  authorize,
} from "../../../shared/middlewares/auth.middleware";
import { UserRole } from "../../../shared/enums/domain.enums";
import { asyncHandler } from "../../../shared/utils/async-handler";
import { auditController } from "../controllers/audit.controller";
import { env } from "../../../config/env";
import { requireRecentMfa } from "../../../shared/middlewares/admin-security.middleware";
import { adminRateLimit } from "../../../shared/middlewares/rate-limit-middleware";

export const auditRouter = Router();

auditRouter.get(
  `${env.adminApiSegment}/audit-logs`,
  authenticate,
  adminRateLimit,
  authorize(UserRole.ADMIN),
  requireRecentMfa(15),
  asyncHandler(auditController.list),
);

auditRouter.get(
  `${env.adminApiSegment}/kpis`,
  authenticate,
  adminRateLimit,
  authorize(UserRole.ADMIN),
  requireRecentMfa(15),
  asyncHandler(auditController.kpis),
);
