import type { Request, Response } from "express";
import { asyncHandler } from "../../common/middleware/async-handler.js";
import { healthService } from "./health.service.js";
import { HEALTH_STATUS } from "./health.constants.js";

export const getHealth = asyncHandler(async (_req: Request, res: Response) => {
  const data = await healthService.getHealth();
  const healthy = data.status === HEALTH_STATUS.OK;

  res.status(healthy ? 200 : 503).json({
    success: healthy,
    data,
  });
});
