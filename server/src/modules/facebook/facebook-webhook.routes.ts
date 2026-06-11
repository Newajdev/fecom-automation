import { Router } from "express";
import {
  receiveFacebookWebhook,
  verifyFacebookWebhook,
} from "./facebook-webhook.controller.js";

const router = Router();

router.get("/", verifyFacebookWebhook);
router.post("/", receiveFacebookWebhook);

export { router as facebookWebhookRoutes };
