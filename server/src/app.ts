import express from "express";
import cors from "cors";
import helmet from "helmet";
import { pinoHttp } from "pino-http";
import { toNodeHandler } from "better-auth/node";
import { env } from "./config/env.js";
import { errorHandler } from "./common/errors/error-handler.js";
import { requestId } from "./common/middleware/request-id.js";
import { captureRawBody } from "./common/middleware/raw-body.js";
import { auth } from "./infrastructure/auth/better-auth.js";
import { logger } from "./infrastructure/logger/index.js";
import { AUTH_INTERNAL_PREFIX } from "./modules/auth/auth.constants.js";
import { createApiRouter, getApiPrefix } from "./routes/index.js";

export function createApp() {
  const app = express();

  app.use(requestId);
  app.use(
    pinoHttp({
      logger,
      customProps: (req) => ({ requestId: req.requestId }),
    }),
  );
  app.use(helmet());
  app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }));

  app.all(
    `${getApiPrefix()}${AUTH_INTERNAL_PREFIX}/*splat`,
    toNodeHandler(auth),
  );

  app.use(
    express.json({
      verify: captureRawBody,
      limit: "2mb",
    }),
  );

  app.use(getApiPrefix(), createApiRouter());

  app.use((_req, res) => {
    res.status(404).json({
      success: false,
      error: { code: "NOT_FOUND", message: "Route not found" },
    });
  });

  app.use(errorHandler);

  return app;
}
