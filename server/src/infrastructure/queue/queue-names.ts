export const QueueName = {
  FACEBOOK: "facebook.queue",
  AI: "ai.queue",
  EMBEDDING: "embedding.queue",
  ORDER: "order.queue",
  COURIER: "courier.queue",
  NOTIFICATION: "notification.queue",
} as const;

export type QueueName = (typeof QueueName)[keyof typeof QueueName];
