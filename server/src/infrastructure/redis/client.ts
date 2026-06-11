import { Redis } from "ioredis";
import { env } from "../../config/env.js";
import { logger } from "../logger/index.js";

export const redis = new Redis(env.REDIS_URL, {
  maxRetriesPerRequest: null,
  enableReadyCheck: false,
  lazyConnect: true,
  connectTimeout: 2000,
  retryStrategy: (times) => Math.min(times * 200, 2000),
});

redis.on("error", (err: Error) => {
  logger.error({ err }, "Redis connection error");
});

export async function checkRedisConnection(): Promise<boolean> {
  try {
    const result = await Promise.race([
      redis.status === "ready" ? redis.ping() : redis.connect().then(() => redis.ping()),
      new Promise<never>((_, reject) => {
        setTimeout(() => reject(new Error("Redis connection timeout")), 2000);
      }),
    ]);
    return result === "PONG";
  } catch (err) {
    logger.error({ err }, "Redis connection check failed");
    return false;
  }
}

export async function closeRedisConnection(): Promise<void> {
  await redis.quit();
}
