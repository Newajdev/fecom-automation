"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { routes } from "@/constants/routes";
import { useAuth } from "../providers/auth-provider";
import { hasPermission } from "../rbac/access-map";
import type { Role } from "../rbac/roles";
import { getDashboardRoutePermission } from "../utils/dashboard-route-access";

/**
 * Client-side complement to the proxy guard: enforces route permissions on
 * client navigations and when the access-token cookie is unavailable (e.g.
 * expired token pending refresh), using the role from the live auth session.
 */
export function DashboardRouteGuard({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isLoading } = useAuth();

  const requiredPermission = getDashboardRoutePermission(pathname);
  const role = user?.role as Role | undefined;

  const isAllowed =
    requiredPermission === null ||
    requiredPermission === undefined ||
    (role ? hasPermission(role, requiredPermission) : false);

  useEffect(() => {
    if (!isLoading && role && !isAllowed) {
      router.replace(routes.dashboard);
    }
  }, [isLoading, role, isAllowed, router]);

  // Avoid flashing restricted content while the session loads or while
  // redirecting an unauthorized user.
  if (!isAllowed) {
    return null;
  }

  return <>{children}</>;
}
