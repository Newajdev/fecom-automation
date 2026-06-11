import { Router } from "express";
import { env } from "../config/env.js";
import { healthRoutes } from "../modules/health/index.js";
import { facebookWebhookRoutes } from "../modules/facebook/index.js";

export function createApiRouter(): Router {
  const router = Router();

  router.use("/health", healthRoutes);
  router.use("/webhooks/facebook", facebookWebhookRoutes);

  return router;
}

export function getApiPrefix(): string {
  return env.API_PREFIX;
}
