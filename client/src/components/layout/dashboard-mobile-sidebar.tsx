"use client";

import Link from "next/link";
import { Store } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { routes } from "@/constants/routes";
import { formatUserRole } from "@/features/auth/utils/format-user-role";
import type { AuthUser } from "@/features/auth/types/auth.types";
import type { NavSection } from "@/types/dashboard.types";
import { DashboardNav } from "./dashboard-nav";

type DashboardMobileSidebarProps = {
  navSections: NavSection[];
  user: AuthUser | undefined;
  onNavigate?: () => void;
};

export function DashboardMobileSidebar({
  navSections,
  user,
  onNavigate,
}: DashboardMobileSidebarProps) {
  const initials = user?.name
    .split(" ")
    .map((part) => part.charAt(0))
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="flex h-full flex-col">
      <Link
        href={routes.dashboard}
        onClick={onNavigate}
        className="flex items-center gap-3 border-b px-5 py-4"
      >
        <div className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <Store className="size-5" />
        </div>
        <div>
          <p className="text-sm font-semibold leading-none">F-Commerce</p>
          <p className="text-xs text-muted-foreground">Automation</p>
        </div>
      </Link>

      <ScrollArea className="flex-1 px-3 py-4">
        <DashboardNav sections={navSections} onNavigate={onNavigate} />
      </ScrollArea>

      {user ? (
        <div className="border-t px-4 py-4">
          <div className="flex items-center gap-3">
            <Avatar size="sm">
              {user.image ? (
                <AvatarImage src={user.image} alt={user.name} />
              ) : null}
              <AvatarFallback>{initials}</AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{user.name}</p>
              <p className="truncate text-xs text-muted-foreground">
                {formatUserRole(user.role)}
              </p>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
