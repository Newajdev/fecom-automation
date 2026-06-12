import { routes } from "@/constants/routes";
import { Permission } from "../rbac/permissions";

export const dashboardRoutePermissions: Record<string, Permission | null> = {
  [routes.dashboard]: null,
  [routes.facebook]: Permission.VIEW_FACEBOOK_PAGES,
  [routes.products]: Permission.VIEW_PRODUCTS,
  [routes.orders]: Permission.VIEW_ORDERS,
  [routes.customers]: Permission.VIEW_CUSTOMERS,
  [routes.messages]: Permission.VIEW_CONVERSATIONS,
  [routes.analytics]: Permission.VIEW_ANALYTICS,
  [routes.courier]: Permission.VIEW_COURIER,
  [routes.aiAgent]: Permission.VIEW_AI_AGENT,
  // Settings is restricted to SYSTEM_ADMIN and OWNER per the RBAC matrix;
  // MANAGE_USERS is held by exactly those two roles.
  [routes.settings]: Permission.MANAGE_USERS,
  [routes.subscription]: Permission.VIEW_SUBSCRIPTIONS,
};
