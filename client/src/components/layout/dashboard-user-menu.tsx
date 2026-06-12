"use client";

import Link from "next/link";
import { LogOut, Settings, UserRound } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { routes } from "@/constants/routes";
import { dashboardRoutePermissions } from "@/features/auth/constants/dashboard-route-permissions";
import { useAuth } from "@/features/auth/providers/auth-provider";
import { hasPermission } from "@/features/auth/rbac/access-map";
import type { Role } from "@/features/auth/rbac/roles";
import { formatUserRole } from "@/features/auth/utils/format-user-role";
import type { AuthUser } from "@/features/auth/types/auth.types";

type DashboardUserMenuProps = {
  user: AuthUser;
};

export function DashboardUserMenu({ user }: DashboardUserMenuProps) {
  const { logout, isLoggingOut } = useAuth();
  const settingsPermission = dashboardRoutePermissions[routes.settings];
  const canAccessSettings =
    settingsPermission === null ||
    hasPermission(user.role as Role, settingsPermission);
  const initials = user.name
    .split(" ")
    .map((part) => part.charAt(0))
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            className="h-9 gap-2 px-2"
            aria-label="Open account menu"
          />
        }
      >
        <Avatar size="sm">
          {user.image ? <AvatarImage src={user.image} alt={user.name} /> : null}
          <AvatarFallback>{initials}</AvatarFallback>
        </Avatar>
        <span className="hidden max-w-32 truncate text-sm font-medium sm:inline">
          {user.name}
        </span>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="font-normal">
            <div className="flex flex-col gap-1">
              <p className="text-sm font-medium">{user.name}</p>
              <p className="text-xs text-muted-foreground">{user.email}</p>
              <p className="text-xs text-muted-foreground">
                {formatUserRole(user.role)}
              </p>
            </div>
          </DropdownMenuLabel>
        </DropdownMenuGroup>

        {canAccessSettings ? (
          <>
            <DropdownMenuSeparator />

            <DropdownMenuItem render={<Link href={routes.settings} />}>
              <UserRound />
              Profile
            </DropdownMenuItem>

            <DropdownMenuItem render={<Link href={routes.settings} />}>
              <Settings />
              Settings
            </DropdownMenuItem>
          </>
        ) : null}

        <DropdownMenuSeparator />

        <DropdownMenuItem
          variant="destructive"
          disabled={isLoggingOut}
          onClick={() => logout()}
        >
          <LogOut />
          {isLoggingOut ? "Signing out..." : "Sign out"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
