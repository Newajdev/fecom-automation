import { checkDatabaseConnection } from "../../infrastructure/database/client.js";
import { checkRedisConnection } from "../../infrastructure/redis/client.js";

export const healthRepository = {
  async checkServices(): Promise<{ database: boolean; redis: boolean }> {
    const [database, redis] = await Promise.all([
      checkDatabaseConnection(),
      checkRedisConnection(),
    ]);

    return { database, redis };
  },
};
