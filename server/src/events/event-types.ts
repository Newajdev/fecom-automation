export const EventType = {
  PAGE_CONNECTED: "PAGE_CONNECTED",
  PRODUCT_CREATED: "PRODUCT_CREATED",
  MESSAGE_RECEIVED: "MESSAGE_RECEIVED",
  ORDER_CREATED: "ORDER_CREATED",
  ORDER_CONFIRMED: "ORDER_CONFIRMED",
  HUMAN_HANDOFF_REQUIRED: "HUMAN_HANDOFF_REQUIRED",
} as const;

export type EventType = (typeof EventType)[keyof typeof EventType];

export interface DomainEvent<T = unknown> {
  type: EventType;
  payload: T;
  occurredAt: string;
}
