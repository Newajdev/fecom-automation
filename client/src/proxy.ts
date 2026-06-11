import { NextRequest, NextResponse } from "next/server";
import { routes } from "@/constants/routes";
import {
  ACCESS_TOKEN_COOKIE,
  REFRESH_TOKEN_COOKIE,
} from "@/features/auth/constants/auth-cookies";
import { getDashboardRoutePermission } from "@/features/auth/utils/dashboard-route-access";
import { getRoleFromAccessToken } from "@/features/auth/utils/decode-access-token";
import { hasPermission } from "@/features/auth/rbac/access-map";
import { Role, type Role as UserRoleType } from "@/features/auth/rbac/roles";

function hasAuthSession(request: NextRequest): boolean {
  return (
    request.cookies.has(ACCESS_TOKEN_COOKIE) ||
    request.cookies.has(REFRESH_TOKEN_COOKIE)
  );
}

function isKnownRole(role: string): role is UserRoleType {
  return Object.values(Role).includes(role as UserRoleType);
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (!hasAuthSession(request)) {
    const loginUrl = new URL(routes.login, request.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  const requiredPermission = getDashboardRoutePermission(pathname);

  if (requiredPermission === null || requiredPermission === undefined) {
    return NextResponse.next();
  }

  const accessToken = request.cookies.get(ACCESS_TOKEN_COOKIE)?.value;
  if (!accessToken) {
    return NextResponse.next();
  }

  const role = getRoleFromAccessToken(accessToken);
  if (!role || !isKnownRole(role) || !hasPermission(role, requiredPermission)) {
    return NextResponse.redirect(new URL(routes.dashboard, request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*"],
};
