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
  [routes.settings]: Permission.VIEW_ORGANIZATIONS,
  [routes.subscription]: Permission.VIEW_SUBSCRIPTIONS,
};
