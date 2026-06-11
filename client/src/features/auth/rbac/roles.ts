export const Role = {
  SYSTEM_ADMIN: "SYSTEM_ADMIN",
  SYSTEM_MANAGER: "SYSTEM_MANAGER",
  OWNER: "OWNER",
  MANAGER: "MANAGER",
  SUPPORT_AGENT: "SUPPORT_AGENT",
  ORDER_MANAGER: "ORDER_MANAGER",
} as const;

export type Role = (typeof Role)[keyof typeof Role];
