import { logger } from "../infrastructure/logger/index.js";
import { queues } from "../infrastructure/queue/registry.js";
import type { DomainEvent, EventType } from "./event-types.js";

const eventQueueMap: Partial<Record<EventType, keyof typeof queues>> = {
  PAGE_CONNECTED: "facebook",
  MESSAGE_RECEIVED: "facebook",
  PRODUCT_CREATED: "embedding",
  ORDER_CREATED: "order",
  ORDER_CONFIRMED: "order",
  HUMAN_HANDOFF_REQUIRED: "notification",
};

export const eventBus = {
  async publish<T>(type: EventType, payload: T): Promise<void> {
    const event: DomainEvent<T> = {
      type,
      payload,
      occurredAt: new Date().toISOString(),
    };

    const queueKey = eventQueueMap[type];

    if (!queueKey) {
      logger.warn({ type }, "No queue mapped for event type");
      return;
    }

    await queues[queueKey].add(type, event);
    logger.info({ type, queue: queueKey }, "Event published");
  },
};
