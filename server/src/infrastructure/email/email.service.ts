import { env } from "../../config/env.js";
import { logger } from "../logger/index.js";

export type SendEmailInput = {
  to: string;
  subject: string;
  text: string;
  html?: string;
};

export const emailService = {
  async send(input: SendEmailInput): Promise<void> {
    if (env.NODE_ENV === "development") {
      logger.info(
        { to: input.to, subject: input.subject, text: input.text },
        "Email (dev mode — not sent)",
      );
      return;
    }

    logger.warn(
      { to: input.to, subject: input.subject },
      "Email provider not configured — message not sent",
    );
  },
};
