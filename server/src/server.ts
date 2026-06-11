import { createServer } from "node:http";
import { createApp } from "./app.js";
import { env } from "./config/env.js";
import { disconnectDatabase } from "./infrastructure/database/client.js";
import { closeRedisConnection } from "./infrastructure/redis/client.js";
import { closeQueues } from "./infrastructure/queue/registry.js";
import { initSocket, closeSocket } from "./infrastructure/socket/index.js";
import { logger } from "./infrastructure/logger/index.js";

const app = createApp();
const httpServer = createServer(app);

initSocket(httpServer);

httpServer.listen(env.PORT, () => {
  logger.info(
    { port: env.PORT, env: env.NODE_ENV, apiPrefix: env.API_PREFIX },
    "Server started",
  );
});

async function shutdown(signal: string): Promise<void> {
  logger.info({ signal }, "Shutting down");

  httpServer.close();
  await closeSocket();
  await closeQueues();
  await closeRedisConnection();
  await disconnectDatabase();

  process.exit(0);
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
