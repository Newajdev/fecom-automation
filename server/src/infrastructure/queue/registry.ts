import { Queue } from "bullmq";
import { redisConnection } from "../redis/connection.js";
import { QueueName } from "./queue-names.js";

const defaultJobOptions = {
  attempts: 3,
  backoff: { type: "exponential" as const, delay: 2000 },
  removeOnComplete: 1000,
  removeOnFail: 5000,
};

const queueInstances = new Map<QueueName, Queue>();

function getOrCreateQueue(name: QueueName): Queue {
  let queue = queueInstances.get(name);

  if (!queue) {
    queue = new Queue(name, {
      connection: redisConnection,
      defaultJobOptions,
    });
    queueInstances.set(name, queue);
  }

  return queue;
}

export const queues = {
  get facebook() {
    return getOrCreateQueue(QueueName.FACEBOOK);
  },
  get ai() {
    return getOrCreateQueue(QueueName.AI);
  },
  get embedding() {
    return getOrCreateQueue(QueueName.EMBEDDING);
  },
  get order() {
    return getOrCreateQueue(QueueName.ORDER);
  },
  get courier() {
    return getOrCreateQueue(QueueName.COURIER);
  },
  get notification() {
    return getOrCreateQueue(QueueName.NOTIFICATION);
  },
};

export async function closeQueues(): Promise<void> {
  await Promise.all(
    [...queueInstances.values()].map((queue) => queue.close()),
  );
  queueInstances.clear();
}
