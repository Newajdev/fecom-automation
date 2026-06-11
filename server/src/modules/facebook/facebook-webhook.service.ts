import { createHmac, timingSafeEqual } from "node:crypto";
import { env } from "../../config/env.js";
import { ValidationError } from "../../common/errors/app-error.js";
import { eventBus } from "../../events/event-bus.js";
import { EventType } from "../../events/event-types.js";
export const facebookWebhookService = {
  verifySubscription(verifyToken: string, challenge: string): string {
    if (verifyToken !== env.FACEBOOK_WEBHOOK_VERIFY_TOKEN) {
      throw new ValidationError("Invalid verify token");
    }

    return challenge;
  },

  validateSignature(signature: string | undefined, rawBody: Buffer): void {
    if (!env.FACEBOOK_APP_SECRET) {
      return;
    }

    if (!signature) {
      throw new ValidationError("Missing webhook signature");
    }

    const expected =
      "sha256=" +
      createHmac("sha256", env.FACEBOOK_APP_SECRET)
        .update(rawBody)
        .digest("hex");

    const sigBuffer = Buffer.from(signature);
    const expectedBuffer = Buffer.from(expected);

    if (
      sigBuffer.length !== expectedBuffer.length ||
      !timingSafeEqual(sigBuffer, expectedBuffer)
    ) {
      throw new ValidationError("Invalid webhook signature");
    }
  },

  async handleWebhook(payload: unknown): Promise<void> {
    await eventBus.publish(EventType.MESSAGE_RECEIVED, payload);
  },
};
