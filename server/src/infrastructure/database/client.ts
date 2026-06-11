import { PrismaClient } from "@prisma/client";
import { logger } from "../logger/index.js";

export const prisma = new PrismaClient({
  log:
    process.env.NODE_ENV === "development"
      ? ["query", "error", "warn"]
      : ["error"],
});

export async function checkDatabaseConnection(): Promise<boolean> {
  try {
    await Promise.race([
      prisma.$queryRaw`SELECT 1`,
      new Promise<never>((_, reject) => {
        setTimeout(() => reject(new Error("Database connection timeout")), 3000);
      }),
    ]);
    return true;
  } catch (err) {
    logger.error({ err }, "Database connection check failed");
    return false;
  }
}

export async function disconnectDatabase(): Promise<void> {
  await prisma.$disconnect();
}
