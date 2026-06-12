import { Router } from "express";
import { env } from "../config/env.js";
import { authRoutes } from "../modules/auth/index.js";
import { healthRoutes } from "../modules/health/index.js";
import {
  facebookRoutes,
  facebookWebhookRoutes,
} from "../modules/facebook/index.js";
import { productRoutes } from "../modules/products/index.js";

export function createApiRouter(): Router {
  const router = Router();

  router.use("/health", healthRoutes);
  router.use("/auth", authRoutes);
  router.use("/facebook", facebookRoutes);
  router.use("/webhooks/facebook", facebookWebhookRoutes);
  router.use("/products", productRoutes);

  return router;
}

export function getApiPrefix(): string {
  return env.API_PREFIX;
}
