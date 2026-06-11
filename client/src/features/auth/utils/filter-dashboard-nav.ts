import { dashboardNavSections } from "@/constants/dashboard-nav";
import type { NavSection } from "@/types/dashboard.types";
import { dashboardRoutePermissions } from "../constants/dashboard-route-permissions";
import { hasPermission } from "../rbac/access-map";
import type { Role } from "../rbac/roles";

export function filterDashboardNav(role: Role | undefined): NavSection[] {
  if (!role) {
    return [];
  }

  return dashboardNavSections
    .map((section) => ({
      ...section,
      items: section.items.filter((item) => {
        const permission = dashboardRoutePermissions[item.href];

        if (permission === null || permission === undefined) {
          return true;
        }

        return hasPermission(role, permission);
      }),
    }))
    .filter((section) => section.items.length > 0);
}
