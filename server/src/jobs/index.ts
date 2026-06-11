import { Worker } from "bullmq";
import { redisConnection } from "../infrastructure/redis/connection.js";
import { QueueName } from "../infrastructure/queue/queue-names.js";
import { logger } from "../infrastructure/logger/index.js";
import type { DomainEvent } from "../events/event-types.js";

function createWorker(name: string, queueName: string): Worker {
  return new Worker(
    queueName,
    async (job) => {
      const event = job.data as DomainEvent;
      logger.info({ queue: name, eventType: event.type, jobId: job.id }, "Processing job");
      // Worker implementations will be added in later phases
    },
    { connection: redisConnection },
  );
}

const workers = [
  createWorker("facebook", QueueName.FACEBOOK),
  createWorker("ai", QueueName.AI),
  createWorker("embedding", QueueName.EMBEDDING),
  createWorker("order", QueueName.ORDER),
  createWorker("courier", QueueName.COURIER),
  createWorker("notification", QueueName.NOTIFICATION),
];

workers.forEach((worker) => {
  worker.on("failed", (job, err) => {
    logger.error({ queue: worker.name, jobId: job?.id, err }, "Job failed");
  });
});

logger.info("BullMQ workers started");

async function shutdown(): Promise<void> {
  await Promise.all(workers.map((worker) => worker.close()));
  process.exit(0);
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
