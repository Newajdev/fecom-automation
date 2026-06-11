import type { Request, Response } from "express";
import { asyncHandler } from "../../common/middleware/async-handler.js";
import { facebookWebhookVerifySchema } from "./facebook-webhook.validation.js";
import { facebookWebhookService } from "./facebook-webhook.service.js";
import { FACEBOOK_WEBHOOK } from "./facebook-webhook.constants.js";

export const verifyFacebookWebhook = asyncHandler(
  async (req: Request, res: Response) => {
    const query = facebookWebhookVerifySchema.parse(req.query);

    if (query["hub.mode"] !== FACEBOOK_WEBHOOK.MODE_SUBSCRIBE) {
      res.sendStatus(403);
      return;
    }

    const challenge = facebookWebhookService.verifySubscription(
      query["hub.verify_token"],
      query["hub.challenge"],
    );

    res.status(200).send(challenge);
  },
);

export const receiveFacebookWebhook = asyncHandler(
  async (req: Request, res: Response) => {
    const signature = req.headers["x-hub-signature-256"] as string | undefined;

    if (req.rawBody) {
      facebookWebhookService.validateSignature(signature, req.rawBody);
    }

    await facebookWebhookService.handleWebhook(req.body);

    res.sendStatus(200);
  },
);
