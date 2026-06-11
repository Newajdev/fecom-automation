import { disconnectDatabase } from "../client.js";
import { logger } from "../../logger/index.js";
import { seedSystemAdmin } from "./system-admin.seed.js";

async function main(): Promise<void> {
  logger.info("Starting database seed");

  await seedSystemAdmin();

  logger.info("Database seed completed");
}

main()
  .catch((error: unknown) => {
    logger.error({ err: error }, "Database seed failed");
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectDatabase();
  });
