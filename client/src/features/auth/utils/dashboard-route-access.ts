import { dashboardRoutePermissions } from "../constants/dashboard-route-permissions";
import type { Permission } from "../rbac/permissions";

export function getDashboardRoutePermission(
  pathname: string,
): Permission | null | undefined {
  const sortedRoutes = Object.keys(dashboardRoutePermissions).sort(
    (a, b) => b.length - a.length,
  );

  for (const route of sortedRoutes) {
    if (pathname === route || pathname.startsWith(`${route}/`)) {
      return dashboardRoutePermissions[route];
    }
  }

  return undefined;
}
