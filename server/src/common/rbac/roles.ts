export const Role = {
  SYSTEM_ADMIN: "SYSTEM_ADMIN",
  SYSTEM_MANAGER: "SYSTEM_MANAGER",
  OWNER: "OWNER",
  MANAGER: "MANAGER",
  SUPPORT_AGENT: "SUPPORT_AGENT",
  ORDER_MANAGER: "ORDER_MANAGER",
} as const;

export type Role = (typeof Role)[keyof typeof Role];

export const PlatformRoles = [Role.SYSTEM_ADMIN, Role.SYSTEM_MANAGER] as const;

export const OrganizationRoles = [
  Role.OWNER,
  Role.MANAGER,
  Role.SUPPORT_AGENT,
  Role.ORDER_MANAGER,
] as const;
