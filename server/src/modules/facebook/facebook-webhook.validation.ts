import { z } from "zod";

export const facebookWebhookVerifySchema = z.object({
  "hub.mode": z.string(),
  "hub.verify_token": z.string(),
  "hub.challenge": z.string(),
});

export const facebookWebhookBodySchema = z.object({
  object: z.string(),
  entry: z.array(z.record(z.unknown())).optional(),
});
